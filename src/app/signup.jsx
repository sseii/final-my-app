import React, { useState } from 'react';
import { SafeAreaView, View, Text, TextInput, StyleSheet, Pressable, KeyboardAvoidingView, Platform, ScrollView, Alert, Modal, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import AuthHeader from '@/components/AuthHeader';
import { setUserProfile } from '@/store/userStore';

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

  const handleSubmit = () => {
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
      Alert.alert('필수 입력', `필수 입력 항목을 모두 작성해주세요.\n\n누락된 항목:\n${missingFields.join(', ')}`);
      return;
    }

    // 생년월일 검증: 2000~2019년생만 가입 가능
    if (!isBirthDateValid()) {
      Alert.alert('가입 불가', '올바른 생년월일을 입력해주세요. (2000~2019년생만 가입 가능)');
      return;
    }

    setUserProfile({
      username,
      password,
      fullName,
      birthYear,
      birthMonth,
      birthDay,
      phone,
      gender,
      residence,
    });

    router.replace('/(tabs)');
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
                (!isFormValid() || !isBirthDateValid()) && styles.primaryBtnDisabled,
                pressed && !(!isFormValid() || !isBirthDateValid()) && styles.btnPressed
              ]} 
              onPress={handleSubmit}
              disabled={!isFormValid() || !isBirthDateValid()}
            >
              <Text style={styles.primaryBtnText}>가입하기</Text>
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
