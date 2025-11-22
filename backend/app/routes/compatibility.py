# backend/app/routes/compatibility.py
"""관계 리포트(궁합 분석) 관련 API 라우터"""

from datetime import datetime
from fastapi import APIRouter, HTTPException
from typing import Any, Dict, Tuple

from ..models import CompatibilityRequest
from ..services.saju_logic import (
    SajuCalculationError,
    calculate_saju_report,
)

router = APIRouter(prefix="/api", tags=["compatibility"])


def get_score_analysis(score_type: str, score: int) -> Dict[str, str]:
    """점수 타입과 점수값에 따라 분석 설명을 반환"""
    if score_type == "original":  # 사회적 관계
        if score >= 90:
            return {
                "level": "매우 높음",
                "description": "두 사람의 사회적 관계가 매우 우수합니다. 외부에서 보기에도 조화롭고 안정적인 관계를 유지하고 있습니다.",
            }
        elif score >= 80:
            return {
                "level": "높음",
                "description": "사회적 관계가 양호합니다. 주변 사람들에게도 좋은 인상을 주는 관계입니다.",
            }
        elif score >= 70:
            return {
                "level": "보통",
                "description": "사회적 관계가 평균 수준입니다. 서로의 차이를 이해하고 존중하는 노력이 필요합니다.",
            }
        elif score >= 60:
            return {
                "level": "낮음",
                "description": "사회적 관계에 개선의 여지가 있습니다. 서로의 의견을 더 자주 나누고 소통하는 것이 좋습니다.",
            }
        else:
            return {
                "level": "매우 낮음",
                "description": "사회적 관계에 주의가 필요합니다. 서로의 입장을 이해하려는 노력과 대화가 중요합니다.",
            }
    elif score_type == "final":  # 깊은 관계
        if score >= 90:
            return {
                "level": "매우 높음",
                "description": "두 사람의 깊은 관계가 매우 우수합니다. 서로를 깊이 이해하고 신뢰하는 관계입니다.",
            }
        elif score >= 80:
            return {
                "level": "높음",
                "description": "깊은 관계가 양호합니다. 서로에 대한 이해도가 높고 마음을 나눌 수 있는 관계입니다.",
            }
        elif score >= 70:
            return {
                "level": "보통",
                "description": "깊은 관계가 평균 수준입니다. 서로의 내면을 더 알아가기 위한 시간이 필요합니다.",
            }
        elif score >= 60:
            return {
                "level": "낮음",
                "description": "깊은 관계 형성에 노력이 필요합니다. 진솔한 대화와 서로에 대한 관심이 중요합니다.",
            }
        else:
            return {
                "level": "매우 낮음",
                "description": "깊은 관계 형성에 많은 노력이 필요합니다. 서로의 감정과 생각을 공유하는 시간을 늘리는 것이 좋습니다.",
            }
    else:  # stress (스트레스)
        if score <= 10:
            return {
                "level": "매우 낮음",
                "description": "관계에서 느끼는 스트레스가 거의 없습니다. 매우 편안하고 안정적인 관계입니다.",
            }
        elif score <= 20:
            return {
                "level": "낮음",
                "description": "관계에서 느끼는 스트레스가 낮습니다. 대부분의 상황에서 편안하게 지낼 수 있습니다.",
            }
        elif score <= 30:
            return {
                "level": "보통",
                "description": "관계에서 느끼는 스트레스가 평균 수준입니다. 때때로 갈등이 있지만 해결 가능한 수준입니다.",
            }
        elif score <= 40:
            return {
                "level": "높음",
                "description": "관계에서 느끼는 스트레스가 높습니다. 서로의 차이를 인정하고 존중하는 노력이 필요합니다.",
            }
        else:
            return {
                "level": "매우 높음",
                "description": "관계에서 느끼는 스트레스가 매우 높습니다. 전문적인 상담이나 충분한 대화 시간이 필요할 수 있습니다.",
            }


def parse_dob(dob_str: str) -> Tuple[int, int, int]:
    """YYYY-MM-DD -> (year, month, day)"""
    try:
        date_obj = datetime.strptime(dob_str, "%Y-%m-%d")
        return date_obj.year, date_obj.month, date_obj.day
    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=f"날짜 형식이 올바르지 않습니다. YYYY-MM-DD 형식이어야 합니다: {dob_str}",
        ) from e


def convert_gender(gender_str: str) -> int:
    """gender 문자열을 숫자로 변환. male -> 1, female -> 0"""
    gender_lower = gender_str.lower()
    if gender_lower == "male":
        return 1
    elif gender_lower == "female":
        return 0
    else:
        raise HTTPException(
            status_code=400,
            detail=f"성별은 'male' 또는 'female'이어야 합니다. 받은 값: {gender_str}",
        )


@router.post("/compatibility")
async def compatibility_endpoint(payload: CompatibilityRequest) -> Dict[str, Any]:
    """관계 리포트(궁합 분석) API"""
    # 1) 입력 날짜 파싱
    user_solar_year, user_solar_month, user_solar_day = parse_dob(payload.user.dob)
    friend_solar_year, friend_solar_month, friend_solar_day = parse_dob(payload.friend.dob)

    # 2) 출생 연도 검증 (현재 2000~2010으로 제한)
    for label, year in (("user", user_solar_year), ("friend", friend_solar_year)):
        if not 2000 <= year <= 2010:
            raise HTTPException(
                status_code=400,
                detail=f"{label}의 출생 연도는 2000년부터 2010년 사이여야 합니다.",
            )

    # 3) 사주 로직에 넘길 입력값 변환
    user_dict = {
        "gender": convert_gender(payload.user.gender),
        "solar_year": user_solar_year,
        "solar_month": user_solar_month,
        "solar_day": user_solar_day,
        "solar_hour": 12,
        "solar_minute": 0,
    }

    friend_dict = {
        "gender": convert_gender(payload.friend.gender),
        "solar_year": friend_solar_year,
        "solar_month": friend_solar_month,
        "solar_day": friend_solar_day,
        "solar_hour": 12,
        "solar_minute": 0,
    }

    # 4) 사주 분석 호출
    try:
        full_report = calculate_saju_report(user_dict, friend_dict)
    except SajuCalculationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    # 5) 결과 정리
    scores = full_report.get("scores", {})
    traits = full_report.get("traits", {})

    original_score = round(scores.get("original", 0))
    final_score = round(scores.get("final", 0))
    stress_score = round(scores.get("stress", 0))

    final_result = {
        "original_score": original_score,
        "final_score": final_score,
        "stress_score": stress_score,
        "traits": {
            "user": traits.get("user", []),
            "friend": traits.get("friend", []),
        },
        "analysis": {
            "original": get_score_analysis("original", original_score),
            "final": get_score_analysis("final", final_score),
            "stress": get_score_analysis("stress", stress_score),
        },
    }

    return {"result": final_result}
