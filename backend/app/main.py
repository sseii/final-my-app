# backend/app/main.py

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
import time
import traceback

from .database import Base, engine
from . import db_models   # 반드시 import 해야 테이블 생성됨
from .routes import auth, compatibility, health, friend, attendance
from .services.saju_logic import preload_saju_resources


# ============================
# DB 테이블 생성
# ============================

Base.metadata.create_all(bind=engine)


# ============================
# FastAPI 앱 생성
# ============================

app = FastAPI(title="TeamProjectV2 API")


# ============================
# CORS (팀원 코드 방식 반영)
# ============================

origins = [
    "http://localhost:8081",  # 팀원 버전
    "http://localhost:5173",  # Vite 개발환경
    "*",   # Expo / 앱 테스트까지 포함하려면 모두 허용
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,  # 로그인/쿠키 필요한 경우 True
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================
# 미들웨어 / 로깅
# ============================

class LoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        client = request.client.host if request.client else "unknown"

        print(f"[REQUEST] {request.method} {request.url.path} ({client})")
        print(f"[HEADERS] {dict(request.headers)}")

        try:
            response = await call_next(request)
            elapsed = time.time() - start_time
            print(f"[RESPONSE] {response.status_code} ({elapsed:.3f}s)")
            return response
        except Exception as e:
            elapsed = time.time() - start_time
            print(f"[ERROR] {request.method} {request.url.path} - after {elapsed:.3f}s")
            print(traceback.format_exc())
            raise

app.add_middleware(LoggingMiddleware)


# ============================
# 예외 핸들러
# ============================

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    print(f"[VALIDATION ERROR] URL: {request.url}")
    for error in exc.errors():
        print(f"  - {error}")

    first = exc.errors()[0] if exc.errors() else {}
    return JSONResponse(
        status_code=400,
        content={"detail": first.get("msg", "입력 검증 오류"), "errors": exc.errors()},
    )


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    print("[GLOBAL ERROR]")
    print(traceback.format_exc())

    return JSONResponse(
        status_code=500,
        content={"detail": "서버 내부 오류", "error": str(exc)},
    )


# ============================
# 라우터 등록
# ============================

app.include_router(auth.router)
app.include_router(compatibility.router)
app.include_router(health.router)
app.include_router(friend.router)       # 수동 친구 등록
app.include_router(attendance.router)   # 출석 체크


# ============================
# 서버 시작 시 실행
# ============================

@app.on_event("startup")
async def startup_event():
    print("=====================================")
    print("🚀 FastAPI 서버 시작!")
    print("📡 http://127.0.0.1:8000")
    print("=====================================")
    preload_saju_resources()
    print("📘 사주 리소스 로드 완료")
    print("=====================================")