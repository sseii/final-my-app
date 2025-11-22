# 백엔드 서버 설정 가이드

## Expo Go에서 백엔드 연동하기

### 1. 백엔드 서버 시작

#### Windows:
```bash
cd backend
start_server.bat
```

#### Mac/Linux:
```bash
cd backend
chmod +x start_server.sh
./start_server.sh
```

또는 직접 실행:
```bash
cd backend
source venv/bin/activate  # Windows: venv\Scripts\activate.bat
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. 컴퓨터 IP 주소 확인

#### Windows:
```bash
ipconfig
```
"IPv4 주소"를 찾으세요 (예: 10.181.158.26)

#### Mac/Linux:
```bash
ifconfig | grep "inet "
# 또는
ip addr show
```

### 3. 프론트엔드 API 설정 변경

`frontend/src/config/api.js` 파일을 열고:

```javascript
const YOUR_LOCAL_IP = 'http://10.181.158.26:8000'; // 여기를 본인의 IP 주소로 변경
```

### 4. Expo Go에서 테스트

1. 백엔드 서버가 실행 중인지 확인
2. 프론트엔드와 백엔드가 같은 Wi-Fi 네트워크에 연결되어 있는지 확인
3. Expo Go 앱 실행
4. API 호출이 정상적으로 작동하는지 확인

### 문제 해결

#### 연결이 안 될 때:
1. 방화벽 설정 확인 (포트 8000이 열려있는지)
2. 백엔드 서버가 `0.0.0.0:8000`에서 실행 중인지 확인
3. 프론트엔드와 백엔드가 같은 네트워크에 있는지 확인
4. IP 주소가 올바른지 확인

#### CORS 오류가 발생할 때:
- 백엔드의 `app/main.py`에서 CORS 설정이 `origins = ["*"]`로 되어 있는지 확인

