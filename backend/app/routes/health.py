"""헬스체크 및 기본 API 라우터"""
from fastapi import APIRouter

router = APIRouter(tags=["health"])


@router.get("/health")
async def health_check() -> dict[str, str]:
    """서버 상태 확인"""
    return {"status": "ok"}


@router.get("/")
async def root() -> dict[str, str]:
    """루트 엔드포인트"""
    return {"message": "Welcome to TeamProjectV2 backend"}