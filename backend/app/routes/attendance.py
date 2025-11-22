# backend/app/routes/attendance.py
"""출석체크 관련 API 라우터 (DB 버전)"""

from datetime import date, datetime, timedelta
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from ..database import get_db
from ..db_models import User, Attendance

router = APIRouter(prefix="/api/attendance", tags=["attendance"])


# ------------ Pydantic 스키마 ------------

class AttendanceCheckRequest(BaseModel):
    username: str  # 프론트에서 쓰던 아이디 (지금 User.email 에 매핑 중)


class WeeklyAttendanceResponse(BaseModel):
    weeklyAttendance: List[Dict[str, Any]]
    consecutiveDays: int
    totalDays: int
    lastAttendanceDate: Optional[str]


class AttendanceStatus(BaseModel):
    lastAttendanceDate: Optional[str]
    consecutiveDays: int
    totalDays: int
    attendanceHistory: List[str]


class AttendanceCheckResponse(BaseModel):
    success: bool
    message: str
    attendance: AttendanceStatus
    bonusCoins: int = 0


# ------------ 유틸 함수 ------------

def get_user_by_username(db: Session, username: str) -> User:
    """username(프론트에서 보내는 아이디) -> User.email 로 조회"""
    user = db.query(User).filter(User.email == username).first()
    if not user:
        raise HTTPException(status_code=404, detail="사용자를 찾을 수 없습니다.")
    return user


def get_or_create_attendance(db: Session, user: User) -> Attendance:
    """해당 유저의 Attendance 레코드가 없으면 새로 만든다."""
    attendance = db.query(Attendance).filter(Attendance.userId == user.id).first()
    if attendance is None:
        attendance = Attendance(
            userId=user.id,
            lastAttendanceDate=None,
            consecutiveDays=0,
            totalDays=0,
            attendanceHistory=[],
        )
        db.add(attendance)
        db.commit()
        db.refresh(attendance)
    return attendance


# ------------ 출석 체크 API ------------

@router.post("/check", response_model=AttendanceCheckResponse)
def check_attendance(
    payload: AttendanceCheckRequest,
    db: Session = Depends(get_db),
):
    """
    출석체크 처리 (JSON 버전의 check_attendance(username) 로직을 DB로 옮긴 것)
    """
    user = get_user_by_username(db, payload.username)
    attendance = get_or_create_attendance(db, user)

    today = date.today()
    today_str = today.isoformat()

    history = attendance.attendanceHistory or []

    # 이미 오늘 출석했는지 확인
    if attendance.lastAttendanceDate == today_str:
        return AttendanceCheckResponse(
            success=False,
            message="오늘은 이미 출석체크를 완료했습니다.",
            attendance=AttendanceStatus(
                lastAttendanceDate=attendance.lastAttendanceDate,
                consecutiveDays=attendance.consecutiveDays,
                totalDays=attendance.totalDays,
                attendanceHistory=history,
            ),
            bonusCoins=0,
        )

    # 연속 출석일 계산
    consecutive_days = 1
    if attendance.lastAttendanceDate:
        last_date = datetime.fromisoformat(attendance.lastAttendanceDate).date()
        yesterday = today - timedelta(days=1)

        if last_date == yesterday:
            consecutive_days = attendance.consecutiveDays + 1
        else:
            consecutive_days = 1
    else:
        # 첫 출석
        consecutive_days = 1

    # totalDays 증가
    total_days = attendance.totalDays + 1

    # 출석 이력 업데이트
    if today_str not in history:
        history.append(today_str)
    # 최근 30일만 유지
    if len(history) > 30:
        history = history[-30:]

    # DB에 값 반영
    attendance.lastAttendanceDate = today_str
    attendance.consecutiveDays = consecutive_days
    attendance.totalDays = total_days
    attendance.attendanceHistory = history

    db.commit()
    db.refresh(attendance)

    # 보상 로직 (JSON 버전과 동일)
    bonus_coins = 0
    if consecutive_days >= 7 and consecutive_days % 7 == 0:
        bonus_coins = 500

    return AttendanceCheckResponse(
        success=True,
        message="출석체크가 완료되었습니다.",
        attendance=AttendanceStatus(
            lastAttendanceDate=attendance.lastAttendanceDate,
            consecutiveDays=attendance.consecutiveDays,
            totalDays=attendance.totalDays,
            attendanceHistory=history,
        ),
        bonusCoins=bonus_coins,
    )


# ------------ 이번 주 출석 현황 API ------------

@router.get("/weekly/{username}", response_model=WeeklyAttendanceResponse)
def get_weekly_attendance(
    username: str,
    db: Session = Depends(get_db),
):
    """
    이번 주 출석 현황 + 연속 출석일 + 총 출석일
    (JSON 버전의 get_weekly_attendance(username) 로직을 DB로 옮긴 것)
    """
    user = get_user_by_username(db, username)
    attendance = get_or_create_attendance(db, user)

    today = date.today()
    days_since_monday = today.weekday()  # 월요일=0
    monday = today - timedelta(days=days_since_monday)

    history = set(attendance.attendanceHistory or [])

    weekly_attendance = []
    for i in range(7):
        d = monday + timedelta(days=i)
        d_str = d.isoformat()
        weekly_attendance.append({
            "date": d_str,
            "day": i + 1,
            "completed": d_str in history,
            "isToday": d == today,
        })

    return WeeklyAttendanceResponse(
        weeklyAttendance=weekly_attendance,
        consecutiveDays=attendance.consecutiveDays,
        totalDays=attendance.totalDays,
        lastAttendanceDate=attendance.lastAttendanceDate,
    )