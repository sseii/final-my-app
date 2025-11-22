# backend/app/routes/friend.py

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from sqlalchemy.orm import Session

from ..database import get_db
from ..db_models import ManualFriend

router = APIRouter(prefix="/friends", tags=["friends"])


# ---------------------------
# Pydantic 스키마
# ---------------------------

class ManualFriendCreate(BaseModel):
    name: str
    nickname: Optional[str] = None
    gender: Optional[str] = None
    birthdate: Optional[str] = None   # "YYYY-MM-DD"
    memo: Optional[str] = None


class ManualFriendOut(BaseModel):
    id: int
    name: str
    nickname: Optional[str]
    gender: Optional[str]
    birthdate: Optional[str]
    memo: Optional[str]

    class Config:
        orm_mode = True


# ---------------------------
# 현재 로그인 유저 ID (임시)
# ---------------------------

def get_current_user_id() -> int:
    """
    TODO: 나중에 JWT 연동 시 실제 로그인 유저 ID로 교체
    지금은 테스트용으로 1번 유저 고정
    """
    return 1


# ---------------------------
# 수동 친구 등록
# ---------------------------

@router.post("/manual", response_model=ManualFriendOut)
def create_manual_friend(
    payload: ManualFriendCreate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    mf = ManualFriend(
        ownerId=current_user_id,
        name=payload.name,
        nickname=payload.nickname,
        gender=payload.gender,
        birthdate=payload.birthdate,
        memo=payload.memo,
    )
    db.add(mf)
    db.commit()
    db.refresh(mf)
    return mf


# ---------------------------
# 수동 친구 목록 조회
# ---------------------------

@router.get("/manual", response_model=List[ManualFriendOut])
def list_manual_friends(
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    friends = (
        db.query(ManualFriend)
        .filter(ManualFriend.ownerId == current_user_id)
        .order_by(ManualFriend.createdAt.desc())
        .all()
    )
    return friends


# ---------------------------
# 수동 친구 수정
# ---------------------------

@router.put("/manual/{friend_id}", response_model=ManualFriendOut)
def update_manual_friend(
    friend_id: int,
    updates: ManualFriendCreate,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    mf = (
        db.query(ManualFriend)
        .filter(ManualFriend.id == friend_id, ManualFriend.ownerId == current_user_id)
        .first()
    )

    if not mf:
        raise HTTPException(status_code=404, detail="친구를 찾을 수 없습니다.")

    for key, value in updates.dict(exclude_unset=True).items():
        setattr(mf, key, value)

    db.commit()
    db.refresh(mf)
    return mf


# ---------------------------
# 수동 친구 삭제
# ---------------------------

@router.delete("/manual/{friend_id}")
def delete_manual_friend(
    friend_id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(get_current_user_id),
):
    mf = (
        db.query(ManualFriend)
        .filter(ManualFriend.id == friend_id, ManualFriend.ownerId == current_user_id)
        .first()
    )

    if not mf:
        raise HTTPException(status_code=404, detail="친구를 찾을 수 없습니다.")

    db.delete(mf)
    db.commit()

    return {"success": True, "message": "친구가 삭제되었습니다."}
