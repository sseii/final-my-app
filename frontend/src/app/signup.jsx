import React, { useState } from 'react';
import { SafeAreaView, View, Text, TextInput, StyleSheet, Pressable, KeyboardAvoidingView, Platform, ScrollView, Alert, Modal, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import AuthHeader from '@/components/AuthHeader';
import { setUserProfile } from '@/store/userStore';
import { API_ENDPOINTS } from '@/config/api';

// 대한민국 행정구역 목록
const REGIONS = [
  '서울특별시',
  '부산광역시',
  '대구광역시',
  '인천광역시',
  '광주광역시',
  '대전광역시',
  '울산광역시',
  '세종특별자치시',
  '경기도',
  '강원도',
  '충청북도',
  '충청남도',
  '전라북도',
  '전라남도',
  '경상북도',
  '경상남도',
  '제주특별자치도',
];

export default function SignUpScreen() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthDay, setBirthDay] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('');
  const [residence, setResidence] = useState('');
  const [showGenderModal, setShowGenderModal] = useState(false);
  const [showRegionModal, setShowRegionModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 전화번호 포맷팅 함수
  const formatPhoneNumber = (value) => {
    // 하이픈 제거
    const cleaned = value.replace(/-/g, '').replace(/\s/g, '');
    
    // 010으로 시작하는 11자리 번호만 포맷팅
    if (cleaned.length <= 3) {
      return cleaned;
    } else if (cleaned.length <= 7) {
      return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
    } else if (cleaned.length <= 11) {
      return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7)}`;
    } else {
      // 11자리 초과 시 이전 값 유지
      return phone;
    }
  };

  // 모든 필수 필드가 입력되었는지 확인
  const isFormValid = () => {
    return (
      username.trim() !== '' &&
      password.trim() !== '' &&
      fullName.trim() !== '' &&
      birthYear.trim() !== '' &&
      birthMonth.trim() !== '' &&
      birthDay.trim() !== '' &&
      phone.trim() !== '' &&
      gender !== '' &&
      residence !== ''
    );
  };

  // 생년월일 유효성 검증
  const isBirthDateValid = () => {
    if (!birthYear || !birthMonth || !birthDay) {
      return false;
    }
    const year = parseInt(birthYear, 10);
    const month = parseInt(birthMonth, 10);
    const day = parseInt(birthDay, 10);
    
    if (isNaN(year) || year < 2000 || year > 2019) {
      return false;
    }
    if (isNaN(month) || month < 1 || month > 12) {
      return false;
    }
    if (isNaN(day) || day < 1 || day > 31) {
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (isSubmitting) {
      console.log('[Signup] 이미 제출 중입니다.');
      return;
    }
    
    console.log('[Signup] 버튼 클릭됨');
    setIsSubmitting(true);
  
    // 필수 필드 검증 및 누락된 필드 확인
    const missingFields = [];
    
    if (!username.trim()) missingFields.push('아이디');
    if (!password.trim()) missingFields.push('비밀번호');
    if (!fullName.trim()) missingFields.push('이름');
    if (!birthYear.trim()) missingFields.push('생년월일(년)');
    if (!birthMonth.trim()) missingFields.push('생년월일(월)');
    if (!birthDay.trim()) missingFields.push('생년월일(일)');
    if (!phone.trim()) missingFields.push('휴대전화');
    if (!gender) missingFields.push('성별');
    if (!residence) missingFields.push('거주지');
    
    if (missingFields.length > 0) {
      console.log('[Signup] 누락 필드:', missingFields);
      setIsSubmitting(false);
      Alert.alert(
        '필수 입력',
        `필수 입력 항목을 모두 작성해주세요.\n\n누락된 항목:\n${missingFields.join(', ')}`
      );
      return;
    }
  
    // 생년월일 검증
    if (!isBirthDateValid()) {
      console.log('[Signup] 생년월일 검증 실패');
      setIsSubmitting(false);
      Alert.alert('가입 불가', '올바른 생년월일을 입력해주세요. (2000~2019년생만 가입 가능)');
      return;
    }
  
    const payload = {
      username,
      password,
      fullName,
      birthYear,
      birthMonth,
      birthDay,
      phone,
      gender,
      residence,
    };
  
    console.log('[Signup] 서버로 보낼 payload:', payload);
    console.log('[Signup] 요청 URL:', API_ENDPOINTS.SIGNUP);

    // 먼저 서버 연결 확인 (health check)
    try {
      console.log('[Signup] 서버 연결 확인 중...');
      console.log('[Signup] Health check URL:', API_ENDPOINTS.HEALTH);
      const healthCheckUrl = API_ENDPOINTS.HEALTH;
      const healthTimeout = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Health check timeout (5초)')), 5000);
      });
      const healthResponse = await Promise.race([
        fetch(healthCheckUrl, { 
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        }),
        healthTimeout
      ]);
      const healthData = await healthResponse.json();
      console.log('[Signup] 서버 연결 확인 완료:', healthResponse.status, healthData);
    } catch (healthError) {
      const errorMsg = healthError?.message || String(healthError) || '알 수 없는 오류';
      console.warn('[Signup] 서버 연결 확인 실패:', errorMsg);
      console.warn('[Signup] Health check URL:', API_ENDPOINTS.HEALTH);
      console.warn('[Signup] 에러 타입:', typeof healthError);
      console.warn('[Signup] 에러 객체:', healthError);
      
      // Health check 실패 시 사용자에게 알림
      Alert.alert(
        '서버 연결 실패',
        `서버에 연결할 수 없습니다.\n\n` +
        `확인 사항:\n` +
        `1. 백엔드 서버가 실행 중인지 확인\n` +
        `2. 서버 주소: ${API_ENDPOINTS.HEALTH}\n` +
        `3. 같은 Wi-Fi 네트워크에 연결되어 있는지 확인\n` +
        `4. 방화벽 설정 확인\n\n` +
        `오류: ${errorMsg}`,
        [
          { text: '취소', style: 'cancel', onPress: () => setIsSubmitting(false) },
          { text: '그래도 시도', onPress: () => {} }
        ]
      );
      // health check 실패해도 회원가입 시도는 계속 진행 (사용자가 "그래도 시도" 선택 시)
    }

    // 타임아웃 설정 (30초)
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error('요청 시간이 초과되었습니다. 서버 연결을 확인해주세요.'));
      }, 30000);
    });

    try {
      console.log('[Signup] 회원가입 요청 시작...');
      const fetchPromise = fetch(API_ENDPOINTS.SIGNUP, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const response = await Promise.race([fetchPromise, timeoutPromise]);
      console.log('[Signup] 회원가입 요청 완료');
  
      console.log('[Signup] 응답 status:', response.status);
      console.log('[Signup] 응답 statusText:', response.statusText);
      console.log('[Signup] 응답 ok:', response.ok);
      
      // 응답 본문 파싱
      let data = {};
      let responseText = '';
      
      try {
        responseText = await response.text();
        console.log('[Signup] 응답 raw text:', responseText);
        
        if (responseText) {
          try {
            data = JSON.parse(responseText);
            console.log('[Signup] 응답 parsed JSON:', data);
          } catch (parseError) {
            console.error('[Signup] JSON 파싱 실패:', parseError);
            console.log('[Signup] 응답이 JSON이 아닙니다:', responseText);
          }
        }
      } catch (textError) {
        console.error('[Signup] 응답 텍스트 읽기 실패:', textError);
      }
  
      if (!response.ok) {
        const errorMessage = data.detail || data.message || responseText || `서버 오류 (${response.status})`;
        console.error('[Signup] 서버 오류 응답:', {
          status: response.status,
          statusText: response.statusText,
          data: data,
          text: responseText
        });
        Alert.alert('회원가입 실패', errorMessage);
        return;
      }
  
      // ✅ 서버 저장 성공 시 로컬에도 저장
      console.log('[Signup] 회원가입 성공:', data);
      
      // 성공 응답 확인 (success가 false가 아니면 성공으로 간주)
      if (data.success !== false) {
        setUserProfile(payload);
        
        // 여기서 바로 화면 전환 (Alert 안 거치고 즉시 이동)
        console.log('[Signup] 화면 전환 시작: /(tabs)');
        router.replace('/(tabs)');
      } else {
        Alert.alert('회원가입 실패', data.message || '회원가입에 실패했습니다.');
      }
    } catch (error) {
      // 에러 상세 정보 로깅
      const errorInfo = {
        message: error?.message || '알 수 없는 오류',
        name: error?.name || 'Unknown',
        stack: error?.stack || '스택 정보 없음',
        toString: String(error),
      };
      
      console.error('[Signup] 요청 실패 상세:', errorInfo);
      console.error('[Signup] 에러 객체:', error);
      console.error('[Signup] 에러 타입:', typeof error);
      
      let errorMessage = '서버와 통신 중 오류가 발생했습니다.\n\n';
      const errorMsg = error?.message || String(error) || '알 수 없는 오류';
      
      if (errorMsg.includes('시간이 초과') || errorMsg.includes('timeout') || errorMsg.includes('초과')) {
        errorMessage += '요청 시간이 초과되었습니다.\n\n';
        errorMessage += '확인 사항:\n';
        errorMessage += '1. 백엔드 서버가 실행 중인지 확인\n';
        errorMessage += '2. Wi-Fi 연결 상태 확인\n';
        errorMessage += `3. API URL 확인: ${API_ENDPOINTS.SIGNUP}\n`;
        errorMessage += '4. 방화벽 설정 확인\n';
        errorMessage += '5. 서버 콘솔에서 [REQUEST] 로그 확인';
      } else if (errorMsg.includes('Network request failed') || errorMsg.includes('Failed to fetch') || errorMsg.includes('network')) {
        errorMessage += '네트워크 연결 오류가 발생했습니다.\n\n';
        errorMessage += '확인 사항:\n';
        errorMessage += '1. 백엔드 서버가 실행 중인지 확인\n';
        errorMessage += '2. Wi-Fi 연결 상태 확인\n';
        errorMessage += `3. API URL 확인: ${API_ENDPOINTS.SIGNUP}\n`;
        errorMessage += '4. 서버가 0.0.0.0:8000으로 실행 중인지 확인';
      } else {
        errorMessage += `오류 메시지: ${errorMsg}\n\n`;
        errorMessage += `API URL: ${API_ENDPOINTS.SIGNUP}`;
      }
      
      Alert.alert('네트워크 오류', errorMessage);
    } finally {
      // 항상 로딩 상태 해제
      setIsSubmitting(false);
      console.log('[Signup] 제출 상태 해제');
    }
  };  
  

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <AuthHeader />

          <View style={styles.form}>
            <LabeledInput label="아이디" placeholder="아이디를 입력하세요" value={username} onChangeText={setUsername} />
            <LabeledInput label="비밀번호" placeholder="비밀번호를 입력하세요" value={password} onChangeText={setPassword} secure />
            <LabeledInput label="이름" placeholder="이름을 입력하세요" value={fullName} onChangeText={setFullName} />

            <Text style={styles.label}>생년월일</Text>
            <View style={styles.row}>
              <BirthInput
                value={birthYear}
                onChangeText={setBirthYear}
                keyboardType="number-pad"
                maxLength={4}
                unit="년"
              />
              <BirthInput
                value={birthMonth}
                onChangeText={setBirthMonth}
                keyboardType="number-pad"
                maxLength={2}
                unit="월"
              />
              <BirthInput
                value={birthDay}
                onChangeText={setBirthDay}
                keyboardType="number-pad"
                maxLength={2}
                unit="일"
              />
            </View>

            <Text style={styles.label}>휴대전화</Text>
            <TextInput style={[styles.input, styles.inputSpacing]} value="대한민국 +82" editable={false} />
            <TextInput
              style={[styles.input, styles.inputSpacing]}
              placeholder="전화번호 입력하세요 (예: 010-1234-5678)"
              placeholderTextColor="#A0A5AD"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={(value) => {
                const formatted = formatPhoneNumber(value);
                setPhone(formatted);
              }}
              maxLength={13}
            />

            <Text style={styles.label}>성별</Text>
            <Pressable
              style={[styles.input, styles.inputSpacing, styles.selectInput]}
              onPress={() => setShowGenderModal(true)}
            >
              <Text style={[styles.selectText, !gender && styles.placeholderText]}>
                {gender || '성별을 선택하세요'}
              </Text>
            </Pressable>

            <Text style={styles.label}>거주지</Text>
            <Pressable
              style={[styles.input, styles.inputSpacing, styles.selectInput]}
              onPress={() => setShowRegionModal(true)}
            >
              <Text style={[styles.selectText, !residence && styles.placeholderText]}>
                {residence || '거주지를 선택하세요'}
              </Text>
            </Pressable>

            {/* 성별 선택 모달 */}
            <Modal
              visible={showGenderModal}
              transparent={true}
              animationType="slide"
              onRequestClose={() => setShowGenderModal(false)}
            >
              <Pressable 
                style={styles.modalOverlay}
                onPress={() => setShowGenderModal(false)}
              >
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>성별 선택</Text>
                  <TouchableOpacity
                    style={[styles.modalOption, gender === '남성' && styles.modalOptionSelected]}
                    onPress={() => {
                      setGender('남성');
                      setShowGenderModal(false);
                    }}
                  >
                    <Text style={[styles.modalOptionText, gender === '남성' && styles.modalOptionTextSelected]}>
                      남성
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalOption, gender === '여성' && styles.modalOptionSelected]}
                    onPress={() => {
                      setGender('여성');
                      setShowGenderModal(false);
                    }}
                  >
                    <Text style={[styles.modalOptionText, gender === '여성' && styles.modalOptionTextSelected]}>
                      여성
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.modalCancelButton}
                    onPress={() => setShowGenderModal(false)}
                  >
                    <Text style={styles.modalCancelText}>취소</Text>
                  </TouchableOpacity>
                </View>
              </Pressable>
            </Modal>

            {/* 거주지 선택 모달 */}
            <Modal
              visible={showRegionModal}
              transparent={true}
              animationType="slide"
              onRequestClose={() => setShowRegionModal(false)}
            >
              <Pressable 
                style={styles.modalOverlay}
                onPress={() => setShowRegionModal(false)}
              >
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>거주지 선택</Text>
                  <ScrollView 
                    style={styles.modalScrollView}
                    nestedScrollEnabled={true}
                    showsVerticalScrollIndicator={true}
                  >
                    {REGIONS.map((region) => (
                      <TouchableOpacity
                        key={region}
                        style={[styles.modalOption, residence === region && styles.modalOptionSelected]}
                        onPress={() => {
                          setResidence(region);
                          setShowRegionModal(false);
                        }}
                      >
                        <Text style={[styles.modalOptionText, residence === region && styles.modalOptionTextSelected]}>
                          {region}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                  <TouchableOpacity
                    style={styles.modalCancelButton}
                    onPress={() => setShowRegionModal(false)}
                  >
                    <Text style={styles.modalCancelText}>취소</Text>
                  </TouchableOpacity>
                </View>
              </Pressable>
            </Modal>

            <Pressable 
              style={({ pressed }) => [
                styles.primaryBtn, 
                ((!isFormValid() || !isBirthDateValid()) || isSubmitting) && styles.primaryBtnDisabled,
                pressed && !(!isFormValid() || !isBirthDateValid() || isSubmitting) && styles.btnPressed
              ]} 
              onPress={handleSubmit}
              disabled={!isFormValid() || !isBirthDateValid() || isSubmitting}
            >
              <Text style={styles.primaryBtnText}>
                {isSubmitting ? '처리 중...' : '가입하기'}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function LabeledInput({ label, placeholder, value, onChangeText, secure }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholder={placeholder}
        placeholderTextColor="#A0A5AD"
        style={styles.input}
        secureTextEntry={secure}
        value={value}
        onChangeText={onChangeText}
      />
    </View>
  );
}

function BirthInput({ value, onChangeText, keyboardType, maxLength, unit }) {
  return (
    <View style={styles.birthField}>
      <TextInput
        value={value}
        onChangeText={(text) => {
          const cleaned = text.replace(/\D/g, '');
          if (cleaned.length <= maxLength) {
            onChangeText(cleaned);
          }
        }}
        keyboardType={keyboardType}
        maxLength={maxLength}
        style={[styles.input, styles.inputSm, styles.birthInput]}
        placeholder={unit}
        placeholderTextColor="#A0A5AD"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  container: { paddingHorizontal: 24, paddingBottom: 32, flexGrow: 1 },
  form: { marginTop: 16 },
  label: { fontSize: 12, color: '#6B7280', marginLeft: 6, marginBottom: 6 },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: 'rgba(195,198,204,0.8)',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  inputSm: {
    flex: 1,
    textAlign: 'center',
  },
  inputSpacing: {
    marginBottom: 12,
  },
  birthField: {
    flex: 1,
    position: 'relative',
  },
  birthInput: {
    textAlign: 'center',
  },
  primaryBtn: {
    height: 48,
    borderRadius: 12,
    backgroundColor: '#111111',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  primaryBtnDisabled: {
    backgroundColor: '#D1D5DB',
  },
  btnPressed: { opacity: 0.9 },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  selectInput: {
    justifyContent: 'center',
    paddingVertical: 0,
  },
  selectText: {
    fontSize: 14,
    color: '#111827',
  },
  placeholderText: {
    color: '#A0A5AD',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 24,
  },
  modalScrollView: {
    maxHeight: 400,
  },
  modalOption: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalOptionSelected: {
    backgroundColor: '#F9FAFB',
  },
  modalOptionText: {
    fontSize: 16,
    color: '#111827',
  },
  modalOptionTextSelected: {
    color: '#111111',
    fontWeight: '600',
  },
  modalCancelButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  modalCancelText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
});
