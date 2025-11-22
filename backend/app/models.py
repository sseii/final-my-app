"""Pydantic 모델 정의 (요청/응답용)"""
from pydantic import BaseModel, Field


class UserInfo(BaseModel):
    name: str = Field(..., description="사용자 이름")
    gender: str = Field(..., description="male or female")
    dob: str = Field(..., description="YYYY-MM-DD format")


class CompatibilityRequest(BaseModel):
    user: UserInfo
    friend: UserInfo


class SignUpRequest(BaseModel):
    username: str = Field(..., description="사용자 아이디")
    password: str = Field(..., description="비밀번호")
    fullName: str = Field(..., description="이름")
    birthYear: str = Field(default="", description="출생 연도")
    birthMonth: str = Field(default="", description="출생 월")
    birthDay: str = Field(default="", description="출생 일")
    phone: str = Field(default="", description="전화번호")
    gender: str = Field(default="", description="성별 (남자/여자)")
    residence: str = Field(default="", description="거주지")


class LoginRequest(BaseModel):
    username: str = Field(..., description="사용자 아이디")
    password: str = Field(..., description="비밀번호")


class UpdatePasswordRequest(BaseModel):
    username: str = Field(..., description="사용자 아이디")
    currentPassword: str = Field(..., description="현재 비밀번호")
    newPassword: str = Field(..., description="새 비밀번호")


class UpdateProfileRequest(BaseModel):
    username: str = Field(..., description="사용자 아이디")
    fullName: str = Field(..., description="이름")
    birthYear: str = Field(default="", description="출생 연도")
    birthMonth: str = Field(default="", description="출생 월")
    birthDay: str = Field(default="", description="출생 일")
    phone: str = Field(default="", description="전화번호")
    gender: str = Field(default="", description="성별 (남자/여자)")
    residence: str = Field(default="", description="거주지")


class AttendanceCheckRequest(BaseModel):
    username: str = Field(..., description="사용자 아이디")


class AddFriendRequest(BaseModel):
    """친구 추가 요청"""
    username: str = Field(..., description="친구를 등록하는 사용자 아이디")
    name: str = Field(..., description="친구 이름")
    phone: str = Field(..., description="전화번호")
    category: str = Field(
        default="지인",
        description="카테고리 (가족, 친구, 업무, 연인, 교제 전, 지인)",
    )
    gender: str = Field(default="", description="성별 (남자/여자)")
    birthYear: str = Field(default="", description="출생 연도")
    birthMonth: str = Field(default="", description="출생 월")
    birthDay: str = Field(default="", description="출생 일")
    residence: str = Field(default="", description="거주지")
    avatarColor: str = Field(default="#E5E7EB", description="아바타 색상")
    avatarEmoji: str = Field(default="👤", description="아바타 이모지")