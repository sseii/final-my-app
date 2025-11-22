#!/bin/bash
# FastAPI 서버 시작 스크립트 (Linux/Mac)
# 0.0.0.0에 바인딩하여 모든 네트워크 인터페이스에서 접근 가능하도록 설정

echo "Starting FastAPI server..."
echo "Server will be accessible at http://0.0.0.0:8000"
echo ""
echo "To access from Expo Go, use your computer's IP address:"
echo "Example: http://10.181.158.26:8000"
echo ""

cd "$(dirname "$0")"
source venv/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

