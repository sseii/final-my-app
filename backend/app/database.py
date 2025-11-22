# backend/app/database.py
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
import os

# Prisma dev.db 와 동일한 파일 경로
SQLALCHEMY_DATABASE_URL = "sqlite:///C:/Project/final-my-app/backend/prisma/dev.db"

# 데이터베이스 파일 경로 확인
db_path = "C:/Project/final-my-app/backend/prisma/dev.db"
if not os.path.exists(db_path):
    print(f"[WARNING] 데이터베이스 파일이 존재하지 않습니다: {db_path}")
    print(f"[WARNING] 데이터베이스 파일을 생성합니다...")
    # 디렉토리가 없으면 생성
    os.makedirs(os.path.dirname(db_path), exist_ok=True)

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={
        "check_same_thread": False,  # SQLite에서 필요
        "timeout": 10.0,  # 잠금 대기 시간 (초)
    },
    pool_pre_ping=True,  # 연결 유효성 사전 확인
    echo=False,  # SQL 쿼리 로깅 (디버깅 시 True로 변경)
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """데이터베이스 세션 생성 (의존성 주입용)"""
    db = SessionLocal()
    try:
        yield db
    except Exception as e:
        print(f"[ERROR] 데이터베이스 세션 오류: {e}")
        db.rollback()
        raise
    finally:
        db.close()
