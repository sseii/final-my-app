// API 설정 파일
// Expo Go에서 사용할 때는 개발 서버의 실제 IP 주소를 사용해야 합니다.
//
// 설정 방법:
// 1. Windows에서 IP 주소 확인: ipconfig 명령어 사용 (IPv4 주소 확인)
// 2. Mac/Linux에서 IP 주소 확인: ifconfig 또는 ip addr 명령어 사용
// 3. 아래의 YOUR_LOCAL_IP를 본인의 컴퓨터 IP 주소로 변경하세요
//
// 예시:
// - Windows: ipconfig 실행 후 "IPv4 주소" 확인 (예: 10.181.158.26)
// - Mac/Linux: ifconfig | grep "inet " 또는 ip addr show
//
// 환경 변수로 설정하려면:
// Windows: set EXPO_PUBLIC_API_URL=http://10.181.158.26:8000
// Mac/Linux: export EXPO_PUBLIC_API_URL=http://10.181.158.26:8000

// ⚠️ 중요: 아래 IP 주소를 본인의 컴퓨터 IP 주소로 변경하세요!
const YOUR_LOCAL_IP = '10.181.158.26'; // Wi-Fi 네트워크의 IPv4 주소

const getLocalIP = () => {
  // 환경 변수에서 IP 주소를 가져오거나 기본값 사용
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  
  // 기본값: 설정된 IP 주소 사용
  // Expo Go에서 사용할 때는 실제 IP 주소로 변경 필요
  return __DEV__ ? `http://${YOUR_LOCAL_IP}:8000` : 'http://localhost:8000';
};

export const API_BASE_URL = getLocalIP();

// API 엔드포인트들
export const API_ENDPOINTS = {
  SIGNUP: `${API_BASE_URL}/api/signup`,
  LOGIN: `${API_BASE_URL}/api/login`,
  UPDATE_PASSWORD: `${API_BASE_URL}/api/update-password`,
  UPDATE_PROFILE: `${API_BASE_URL}/api/profile`,
  COMPATIBILITY: `${API_BASE_URL}/api/compatibility`,
  HEALTH: `${API_BASE_URL}/health`,
};

export default API_BASE_URL;

