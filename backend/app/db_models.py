# backend/app/db_models.py

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy.dialects.sqlite import JSON

from .database import Base


class User(Base):
    __tablename__ = "User"  # Prisma 모델명 그대로

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, nullable=False)    # username과 매핑
    password = Column(String, nullable=False)
    nickname = Column(String, nullable=False)
    birthdate = Column(String, nullable=True)
    gender = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    residence = Column(String, nullable=True)

    # ✅ createdAt / updatedAt 에 기본값 강제
    createdAt = Column(
        DateTime,
        default=func.now(),
        server_default=func.now(),
        nullable=False,
    )
    updatedAt = Column(
        DateTime,
        default=func.now(),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    # ====== 관계들 ======
    # Friendship
    friendships = relationship(
        "Friendship",
        back_populates="user",
        foreign_keys="Friendship.userId",
    )
    friendOf = relationship(
        "Friendship",
        back_populates="friend",
        foreign_keys="Friendship.friendId",
    )

    # ManualFriend
    manualFriends = relationship(
        "ManualFriend",
        back_populates="owner",
    )

    # RelationshipReport
    relationshipTargets = relationship(
        "RelationshipReport",
        back_populates="target",
        foreign_keys="RelationshipReport.targetId",
    )
    relationshipReports = relationship(
        "RelationshipReport",
        back_populates="owner",
        foreign_keys="RelationshipReport.ownerId",
    )

    # WeeklyReport
    weeklyReports = relationship(
        "WeeklyReport",
        back_populates="owner",
    )

    # Attendance (1:1)
    attendance = relationship(
        "Attendance",
        back_populates="user",
        uselist=False,
    )


class Friendship(Base):
    __tablename__ = "Friendship"

    id = Column(Integer, primary_key=True, index=True)
    userId = Column(Integer, ForeignKey("User.id"), nullable=False)
    friendId = Column(Integer, ForeignKey("User.id"), nullable=False)
    status = Column(String, nullable=False)
    createdAt = Column(DateTime, server_default=func.now())
    updatedAt = Column(DateTime, server_default=func.now(), onupdate=func.now())

    # User.user(friendships) <-> Friendship.user
    user = relationship(
        "User",
        back_populates="friendships",
        foreign_keys=[userId],
    )
    # User.friendOf <-> Friendship.friend
    friend = relationship(
        "User",
        back_populates="friendOf",
        foreign_keys=[friendId],
    )


class ManualFriend(Base):
    __tablename__ = "ManualFriend"

    id = Column(Integer, primary_key=True, index=True)
    ownerId = Column(Integer, ForeignKey("User.id"), nullable=False)

    name = Column(String, nullable=False)
    nickname = Column(String, nullable=True)
    gender = Column(String, nullable=True)
    birthdate = Column(String, nullable=True)  # "YYYY-MM-DD"
    memo = Column(String, nullable=True)

    createdAt = Column(DateTime, server_default=func.now())

    owner = relationship(
        "User",
        back_populates="manualFriends",
    )


class RelationshipReport(Base):
    __tablename__ = "RelationshipReport"

    id = Column(Integer, primary_key=True, index=True)
    ownerId = Column(Integer, ForeignKey("User.id"), nullable=False)
    targetId = Column(Integer, ForeignKey("User.id"), nullable=False)

    originalScore = Column(Float, nullable=True)
    finalScore = Column(Float, nullable=True)
    stressScore = Column(Float, nullable=True)
    summary = Column(String, nullable=False)
    details = Column(JSON, nullable=True)
    createdAt = Column(DateTime, server_default=func.now())

    owner = relationship(
        "User",
        back_populates="relationshipReports",
        foreign_keys=[ownerId],
    )
    target = relationship(
        "User",
        back_populates="relationshipTargets",
        foreign_keys=[targetId],
    )


class WeeklyReport(Base):
    __tablename__ = "WeeklyReport"

    id = Column(Integer, primary_key=True, index=True)
    ownerId = Column(Integer, ForeignKey("User.id"), nullable=False)

    weekStart = Column(DateTime, nullable=False)
    weekEnd = Column(DateTime, nullable=False)
    summary = Column(String, nullable=False)
    stats = Column(JSON, nullable=True)
    createdAt = Column(DateTime, server_default=func.now())

    owner = relationship(
        "User",
        back_populates="weeklyReports",
    )


class Attendance(Base):
    __tablename__ = "Attendance"

    id = Column(Integer, primary_key=True, index=True)
    userId = Column(Integer, ForeignKey("User.id"), nullable=False, unique=True)

    lastAttendanceDate = Column(String, nullable=True)  # "YYYY-MM-DD"
    consecutiveDays = Column(Integer, nullable=False, default=0)
    totalDays = Column(Integer, nullable=False, default=0)
    attendanceHistory = Column(JSON, nullable=True)

    createdAt = Column(DateTime, server_default=func.now())
    updatedAt = Column(DateTime, server_default=func.now(), onupdate=func.now())

    user = relationship(
        "User",
        back_populates="attendance",
    )