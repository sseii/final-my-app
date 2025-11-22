# backend/app/routes/auth.py
"""인증 관련 API 라우터 (회원가입, 로그인, 비밀번호 변경)"""

from fastapi import APIRouter, HTTPException, Depends
from typing import Any, Dict
from sqlalchemy.orm import Session

from ..models import (
    SignUpRequest,
    LoginRequest,
    UpdatePasswordRequest,
    UpdateProfileRequest,
)
from ..database import get_db
from ..db_models import User

router = APIRouter(prefix="/api", tags=["auth"])


@router.post("/signup")
async def signup_endpoint(
    payload: SignUpRequest,
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    """회원가입 API (SQLite dev.db / User 테이블 사용)"""
    import logging
    import traceback

    logger = logging.getLogger(__name__)

    try:
        # ===== 디버깅 로그 (팀원 코드 스타일 + 형님 코드 결합) =====
        logger.info(f"회원가입 요청 받음: username={payload.username}, fullName={payload.fullName}")
        print(f"[DEBUG] 회원가입 요청 데이터:")
        print(f"  username: {payload.username}")
        print(f"  password: {'*' * len(payload.password) if payload.password else '(empty)'}")
        print(f"  fullName: {payload.fullName}")
        print(f"  birthYear: {payload.birthYear}")
        print(f"  birthMonth: {payload.birthMonth}")
        print(f"  birthDay: {payload.birthDay}")
        print(f"  phone: {payload.phone}")
        print(f"  gender: {payload.gender}")
        print(f"  residence: {payload.residence}")

        # ===== 필수 필드 검증 =====
        if not payload.username or not payload.username.strip():
            print("[ERROR] 아이디가 비어있음")
            raise HTTPException(status_code=400, detail="아이디를 입력해주세요.")

        if not payload.password or not payload.password.strip():
            print("[ERROR] 비밀번호가 비어있음")
            raise HTTPException(status_code=400, detail="비밀번호를 입력해주세요.")

        if not payload.fullName or not payload.fullName.strip():
            print("[ERROR] 이름이 비어있음")
            raise HTTPException(status_code=400, detail="이름을 입력해주세요.")

        # ===== 생년월일 검증 및 문자열 생성 =====
        birthdate_str = ""
        if payload.birthYear and payload.birthYear.strip():
            try:
                year = int(payload.birthYear.strip())
                # 필요하면 2000~2010으로 바꿔도 됨
                if year < 2000 or year > 2019:
                    print(f"[ERROR] 출생 연도 범위 초과: {year}")
                    raise HTTPException(
                        status_code=400,
                        detail="2000~2019년생만 가입 가능합니다.",
                    )
            except ValueError as e:
                print(f"[ERROR] 출생 연도 변환 실패: {payload.birthYear}, 오류: {e}")
                raise HTTPException(
                    status_code=400,
                    detail="올바른 출생 연도를 입력해주세요.",
                )

            birth_y = payload.birthYear or ""
            birth_m = payload.birthMonth or ""
            birth_d = payload.birthDay or ""
            if birth_y and birth_m and birth_d:
                birthdate_str = f"{birth_y.zfill(4)}-{birth_m.zfill(2)}-{birth_d.zfill(2)}"

        # ===== 아이디 중복 확인 (username -> User.email) =====
        print(f"[DEBUG] 데이터베이스 조회 시작: username={payload.username}")
        existing = db.query(User).filter(User.email == payload.username).first()
        print("[DEBUG] 데이터베이스 조회 완료")

        if existing:
            print(f"[ERROR] 아이디 중복: {payload.username}")
            raise HTTPException(
                status_code=409,
                detail=f"'{payload.username}' 아이디는 이미 사용 중입니다. 다른 아이디를 선택해주세요.",
            )

        # ===== User 레코드 생성 =====
        print("[DEBUG] 사용자 생성 시작")
        new_user = User(
            email=payload.username,      # username을 email 컬럼에 저장
            password=payload.password,   # 실제 서비스에서는 반드시 해싱 필요
            nickname=payload.fullName,
            birthdate=birthdate_str,
            gender=payload.gender,
            phone=payload.phone,
            residence=payload.residence,
        )

        db.add(new_user)
        print("[DEBUG] 데이터베이스 커밋 시작")
        db.commit()
        print("[DEBUG] 데이터베이스 커밋 완료")
        db.refresh(new_user)
        print(f"[DEBUG] 회원가입 성공: user_id={new_user.id}")

        return {
            "success": True,
            "message": "회원가입이 완료되었습니다.",
            "user": {
                "id": new_user.id,
                "username": payload.username,
                "fullName": payload.fullName,
            },
        }
    except HTTPException:
        # 의도적으로 발생시킨 예외는 그대로 전달
        raise
    except Exception as e:
        # 예상치 못한 모든 예외 처리
        error_msg = str(e)
        error_trace = traceback.format_exc()
        print("[ERROR] 회원가입 중 예상치 못한 오류 발생:")
        print(f"[ERROR] 오류 메시지: {error_msg}")
        print(f"[ERROR] 스택 트레이스:\n{error_trace}")
        logger.error(f"회원가입 오류: {error_msg}\n{error_trace}")

        if "database" in error_msg.lower() or "sqlite" in error_msg.lower() or "locked" in error_msg.lower():
            raise HTTPException(
                status_code=503,
                detail="데이터베이스 연결 오류가 발생했습니다. 잠시 후 다시 시도해주세요.",
            )
        else:
            raise HTTPException(
                status_code=500,
                detail=f"서버 오류가 발생했습니다: {error_msg}",
            )


@router.post("/login")
async def login_endpoint(
    payload: LoginRequest,
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    """로그인 API (SQLite dev.db / User 테이블 사용)"""
    print(f"[DEBUG] 로그인 요청 받음: username={payload.username}")
    print(f"[DEBUG] 비밀번호 길이: {len(payload.password) if payload.password else 0}")

    # username -> User.email 기준으로 조회
    user = db.query(User).filter(User.email == payload.username).first()

    if user is None:
        print(f"[ERROR] 사용자를 찾을 수 없음: {payload.username}")
        raise HTTPException(
            status_code=401,
            detail="아이디 또는 비밀번호가 올바르지 않습니다.",
        )

    print(f"[DEBUG] 사용자 찾음: {user.email}")
    print(f"[DEBUG] 저장된 비밀번호: {user.password}")
    print(f"[DEBUG] 입력된 비밀번호: {payload.password}")
    print(f"[DEBUG] 비밀번호 일치 여부: {user.password == payload.password}")

    if user.password != payload.password:
        print("[ERROR] 비밀번호 불일치")
        raise HTTPException(
            status_code=401,
            detail="아이디 또는 비밀번호가 올바르지 않습니다.",
        )

    user_info = {
        "id": user.id,
        "username": user.email,
        "fullName": user.nickname,
        "birthdate": user.birthdate,
        "gender": user.gender,
        "phone": user.phone,
        "residence": user.residence,
    }

    print(f"[DEBUG] 로그인 성공: {user_info.get('username')}")

    return {
        "success": True,
        "message": "로그인 성공",
        "user": user_info,
    }


@router.post("/update-password")
async def update_password_endpoint(
    payload: UpdatePasswordRequest,
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    """비밀번호 변경 API (SQLite dev.db / User 테이블 사용)"""
    print(f"[DEBUG] 비밀번호 변경 요청: username={payload.username}")

    user = db.query(User).filter(User.email == payload.username).first()

    if user is None:
        print(f"[ERROR] 사용자를 찾을 수 없음: {payload.username}")
        raise HTTPException(
            status_code=404,
            detail="사용자를 찾을 수 없습니다.",
        )

    if user.password != payload.currentPassword:
        print("[ERROR] 현재 비밀번호 불일치")
        raise HTTPException(
            status_code=401,
            detail="현재 비밀번호가 올바르지 않습니다.",
        )

    if not payload.newPassword or not payload.newPassword.strip():
        raise HTTPException(
            status_code=400,
            detail="새 비밀번호를 입력해주세요.",
        )

    if len(payload.newPassword) < 4:
        raise HTTPException(
            status_code=400,
            detail="비밀번호는 최소 4자 이상이어야 합니다.",
        )

    user.password = payload.newPassword
    db.commit()
    db.refresh(user)

    print(f"[DEBUG] 비밀번호 변경 성공: {payload.username}")

    return {
        "success": True,
        "message": "비밀번호가 성공적으로 변경되었습니다.",
    }


@router.put("/profile")
async def update_profile_endpoint(
    payload: UpdateProfileRequest,
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    """회원정보 수정 API (SQLite dev.db / User 테이블 사용)"""
    print(f"[DEBUG] 회원정보 수정 요청: username={payload.username}")

    user = db.query(User).filter(User.email == payload.username).first()

    if user is None:
        print(f"[ERROR] 사용자를 찾을 수 없음: {payload.username}")
        raise HTTPException(
            status_code=404,
            detail="사용자를 찾을 수 없습니다.",
        )

    if not payload.fullName or not payload.fullName.strip():
        raise HTTPException(
            status_code=400,
            detail="이름을 입력해주세요.",
        )

    # 생년월일 재검증 및 문자열 갱신
    birthdate_str = user.birthdate or ""
    if payload.birthYear and payload.birthYear.strip():
        try:
            year = int(payload.birthYear.strip())
            if year < 2000 or year > 2019:
                print(f"[ERROR] 출생 연도 범위 초과: {year}")
                raise HTTPException(
                    status_code=400,
                    detail="2000~2019년생만 가능합니다.",
                )
        except ValueError as e:
            print(f"[ERROR] 출생 연도 변환 실패: {payload.birthYear}, 오류: {e}")
            raise HTTPException(
                status_code=400,
                detail="올바른 출생 연도를 입력해주세요.",
            )

        birth_y = payload.birthYear or ""
        birth_m = payload.birthMonth or ""
        birth_d = payload.birthDay or ""
        if birth_y and birth_m and birth_d:
            birthdate_str = f"{birth_y.zfill(4)}-{birth_m.zfill(2)}-{birth_d.zfill(2)}"

    # DB에 반영 (User 컬럼 기준)
    user.nickname = payload.fullName
    user.birthdate = birthdate_str

    if payload.gender is not None:
        user.gender = payload.gender

    if payload.phone is not None:
        user.phone = payload.phone

    if payload.residence is not None:
        user.residence = payload.residence

    db.commit()
    db.refresh(user)

    print(f"[DEBUG] 회원정보 수정 성공: {payload.username}")

    updated_user = {
        "username": user.email,
        "fullName": user.nickname,
        "birthYear": payload.birthYear,
        "birthMonth": payload.birthMonth,
        "birthDay": payload.birthDay,
        "phone": user.phone,
        "gender": user.gender,
        "residence": user.residence,
    }

    return {
        "success": True,
        "message": "회원 정보가 성공적으로 수정되었습니다.",
        "user": updated_user,
    }
