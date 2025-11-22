import React, { useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, View, Text, TextInput, StyleSheet, Pressable, Alert, Modal, TouchableOpacity, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import AppTopHeader from '@/components/AppTopHeader';
import { useUserProfile, setUserProfile } from '@/store/userStore';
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

export default function ProfileScreen() {
  const router = useRouter();
  const profile = useUserProfile();
  const [gender, setGender] = useState(profile?.gender ?? '');
  const [fullName, setFullName] = useState(profile?.fullName ?? '');
  const [birthYear, setBirthYear] = useState(profile?.birthYear ?? '');
  const [birthMonth, setBirthMonth] = useState(profile?.birthMonth ?? '');
  const [birthDay, setBirthDay] = useState(profile?.birthDay ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [residence, setResidence] = useState(profile?.residence ?? '');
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

  useEffect(() => {
    if (!profile) {
      router.replace('/login');
      return;
    }
    setGender(profile.gender ?? '');
    setFullName(profile.fullName ?? '');
    setBirthYear(profile.birthYear ?? '');
    setBirthMonth(profile.birthMonth ?? '');
    setBirthDay(profile.birthDay ?? '');
    setPhone(profile.phone ?? '');
    setResidence(profile.residence ?? '');
  }, [profile, router]);

  if (!profile) {
    return null;
  }

  const handleSave = async () => {
    if (!fullName) {
      Alert.alert('알림', '이름을 입력해주세요.');
      return;
    }

    const payload = {
      username: profile.username,
      fullName,
      birthYear,
      birthMonth,
      birthDay,
      phone,
      gender,
      residence,
    };

    console.log('[Profile] 수정 요청 payload:', payload);
    console.log('[Profile] 수정 요청 URL:', API_ENDPOINTS.UPDATE_PROFILE);

    try {
      const response = await fetch(API_ENDPOINTS.UPDATE_PROFILE, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const text = await response.text();
      console.log('[Profile] 수정 응답 raw text:', text);

      let data = {};
      if (text) {
        try {
          data = JSON.parse(text);
        } catch (e) {
          console.error('[Profile] JSON 파싱 실패:', e);
        }
      }

      if (!response.ok || data.success === false) {
        const msg =
          data.detail ||
          data.message ||
          `서버 오류가 발생했습니다. (status: ${response.status})`;
          console.error('[Profile] 서버 오류 응답:', msg, data);
          Alert.alert('회원정보 수정 실패', msg);
          return;
      }

      // 서버에서 돌려준 user 정보가 있으면 그걸 우선 사용
      const updated = data.user || {};

      setUserProfile({
        ...profile,
        username: updated.username || profile.username,
        fullName: updated.fullName ?? fullName,
        gender: updated.gender ?? gender,
        birthYear: payload.birthYear,
        birthMonth: payload.birthMonth,
        birthDay: payload.birthDay,
        phone: updated.phone ?? phone,
        residence: updated.residence ?? residence,
      });

      console.log('[Profile] 회원정보 수정 성공:', updated);
      Alert.alert('회원정보 수정 완료', '회원정보가 성공적으로 업데이트되었습니다.');
    } catch (error) {
      console.error('[Profile] 수정 요청 실패:', error);
      Alert.alert(
        '오류',
        `회원 정보 수정 중 오류가 발생했습니다. \n\n메시지: ${
         error?.message || String(error)
        }`,
      );
    }
  };


  return (
    <SafeAreaView style={styles.screen}>
      <AppTopHeader title="회원정보" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.avatarWrapper}>
          <View style={styles.avatar}>
            <Text style={styles.avatarInitial}>{profile.fullName?.[0] ?? '?'}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>성별</Text>
          <Pressable
            style={[styles.input, styles.selectInput]}
            onPress={() => setShowGenderModal(true)}
          >
            <Text style={[styles.selectText, !gender && styles.placeholderText]}>
              {gender || '성별을 선택하세요'}
            </Text>
          </Pressable>
        </View>

        <ProfileField label="이름" value={fullName} placeholder="이름을 입력하세요" onChangeText={setFullName} />

        <Text style={styles.label}>생년월일</Text>
        <View style={styles.row}>
          <TextInput
            style={[styles.input, styles.inputSm]}
            placeholder="년"
            placeholderTextColor="#A0A5AD"
            keyboardType="number-pad"
            value={birthYear}
            onChangeText={setBirthYear}
            maxLength={4}
          />
          <TextInput
            style={[styles.input, styles.inputSm]}
            placeholder="월"
            placeholderTextColor="#A0A5AD"
            keyboardType="number-pad"
            value={birthMonth}
            onChangeText={setBirthMonth}
            maxLength={2}
          />
          <TextInput
            style={[styles.input, styles.inputSm]}
            placeholder="일"
            placeholderTextColor="#A0A5AD"
            keyboardType="number-pad"
            value={birthDay}
            onChangeText={setBirthDay}
            maxLength={2}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>휴대전화</Text>
          <TextInput style={[styles.input, styles.inputDisabled, styles.inputSpacing]} value="대한민국 +82" editable={false} />
          <TextInput
            style={[styles.input, styles.inputSpacing]}
            value={phone}
            onChangeText={(value) => {
              const formatted = formatPhoneNumber(value);
              setPhone(formatted);
            }}
            placeholder="전화번호를 입력하세요 (예: 010-1234-5678)"
            placeholderTextColor="#B0B6BE"
            keyboardType="phone-pad"
            maxLength={13}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>거주지</Text>
          <Pressable
            style={[styles.input, styles.selectInput]}
            onPress={() => setShowRegionModal(true)}
          >
            <Text style={[styles.selectText, !residence && styles.placeholderText]}>
              {residence || '거주지를 선택하세요'}
            </Text>
          </Pressable>
        </View>

        <Pressable style={({ pressed }) => [styles.primaryBtn, pressed && styles.primaryBtnPressed]} onPress={handleSave}>
          <Text style={styles.primaryBtnText}>수정완료</Text>
        </Pressable>

        <View style={{ height: 40 }} />
      </ScrollView>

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
    </SafeAreaView>
  );
}

function ProfileField({
  label,
  value,
  placeholder,
  onChangeText,
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#B0B6BE"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  avatarWrapper: {
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 16,
  },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: '#EEF2F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 32,
    fontWeight: '700',
    color: '#7E8A9A',
  },
  section: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: 'rgba(195,198,204,0.8)',
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#111827',
  },
  inputDisabled: {
    backgroundColor: '#F8F9FB',
  },
  inputSpacing: {
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  inputSm: {
    flex: 1,
    textAlign: 'center',
  },
  primaryBtn: {
    marginTop: 12,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#111111',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnPressed: {
    opacity: 0.85,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  selectInput: {
    justifyContent: 'center',
    paddingVertical: 0,
  },
  selectText: {
    fontSize: 15,
    color: '#111827',
  },
  placeholderText: {
    color: '#B0B6BE',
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
  modalScrollView: {
    maxHeight: 400,
  },
});
