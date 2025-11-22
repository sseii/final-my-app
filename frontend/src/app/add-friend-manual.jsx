import React, { useState } from 'react';
import { SafeAreaView, View, Text, TextInput, StyleSheet, ScrollView, Pressable, Alert, Modal, TouchableOpacity, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { addManuallyRegisteredFriend } from '@/store/friendsStore';
import axios from 'axios';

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

export default function AddFriendManualScreen() {
  const router = useRouter();
  const [gender, setGender] = useState('');
  const [name, setName] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthDay, setBirthDay] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('');
  const [residence, setResidence] = useState('');
  const [showGenderModal, setShowGenderModal] = useState(false);
  const [showRegionModal, setShowRegionModal] = useState(false);

  // 전화번호 포맷팅 함수
  const formatPhoneNumber = (value) => {
    const cleaned = value.replace(/-/g, '').replace(/\s/g, '');
    if (cleaned.length <= 3) {
      return cleaned;
    } else if (cleaned.length <= 7) {
      return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
    } else if (cleaned.length <= 11) {
      return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7)}`;
    } else {
      return phone;
    }
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('알림', '이름을 입력해주세요.');
      return;
    }
    if (!phone.trim()) {
      Alert.alert('알림', '전화번호를 입력해주세요.');
      return;
    }
  
    // 생년월일 문자열 만들기 (YYYY-MM-DD 또는 null)
    const birthdate =
      birthYear && birthMonth && birthDay
        ? `${birthYear.padStart(4, '0')}-${birthMonth.padStart(2, '0')}-${birthDay.padStart(2, '0')}`
        : null;
  
    try {
      // 🔹 백엔드로 보낼 최소 필드 (DB에 저장되는 것만)
      const payload = {
        name: name.trim(),
        nickname: category.trim() || null,
        gender: gender || null,      // 지금은 '남성'/'여성' 그대로 보냄
        birthdate,
        memo: null,
      };
  
      const res = await axios.post(
        'http://127.0.0.1:8000/friends/manual',
        payload,
      );
  
      const created = res.data; // ManualFriendOut과 동일한 구조
  
      // 🔹 프론트 로컬 상태(friendsStore)에는 추가 정보까지 같이 저장
      addManuallyRegisteredFriend({
        id: created.id,           // DB에서 온 id
        name: created.name,
        phone: phone.trim(),
        category: category.trim() || '친구',
        gender: created.gender,
        birthYear,
        birthMonth,
        birthDay,
        residence,
      });
  
      Alert.alert('등록 완료', `${name}님이 친구 목록에 추가되었습니다.`);
      router.push('/friends');
    } catch (e) {
      console.error(e.response?.data || e);
      Alert.alert('오류', '친구 등록 중 문제가 발생했습니다.');
    }
  };
  
  

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={24} color="#111827" />
          </Pressable>
          <Text style={styles.headerTitle}>직접 등록하기</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView 
          style={styles.scroll}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
            {/* Profile Icon */}
          <View style={styles.profileIconContainer}>
            <View style={styles.profileIcon}>
              <Text style={styles.profileIconEmoji}>👤</Text>
            </View>
          </View>

          <View style={styles.form}>
            {/* 성별 */}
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

            {/* 이름 */}
            <LabeledInput 
              label="이름" 
                  placeholder="이름을 입력하세요"
                  value={name}
              onChangeText={setName} 
            />

            {/* 생년월일 */}
            <Text style={styles.label}>생년월일</Text>
            <View style={styles.row}>
              <View style={{ marginRight: 10 }}>
                <BirthInput
                  value={birthYear}
                  onChangeText={setBirthYear}
                  keyboardType="number-pad"
                  maxLength={4}
                  unit="년"
                />
              </View>
              <View style={{ marginRight: 10 }}>
                <BirthInput
                  value={birthMonth}
                  onChangeText={setBirthMonth}
                  keyboardType="number-pad"
                  maxLength={2}
                  unit="월"
                />
              </View>
              <BirthInput
                value={birthDay}
                onChangeText={setBirthDay}
                keyboardType="number-pad"
                maxLength={2}
                unit="일"
              />
            </View>

            {/* 휴대전화 */}
            <View style={styles.section}>
              <Text style={styles.label}>휴대전화</Text>
              <TextInput style={[styles.input, styles.inputDisabled, styles.inputSpacing]} value="대한민국 +82" editable={false} />
              <TextInput
                style={styles.input}
                  placeholder="전화번호 입력하세요"
                placeholderTextColor="#A0A5AD"
                keyboardType="phone-pad"
                  value={phone}
                onChangeText={(value) => {
                  const formatted = formatPhoneNumber(value);
                  setPhone(formatted);
                }}
                maxLength={13}
              />
            </View>

            {/* 거주지 */}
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

            {/* 카테고리 */}
            <LabeledInput 
              label="카테고리" 
              placeholder="예: 친구, 동료, 썸녀 등" 
                  value={category}
              onChangeText={setCategory} 
                />

              {/* Submit Button */}
            <Pressable
              style={({ pressed }) => [
                styles.submitButton,
                (!name.trim() || !phone.trim()) && styles.submitButtonDisabled,
                pressed && !(!name.trim() || !phone.trim()) && styles.submitButtonPressed
              ]}
              onPress={handleSubmit}
                  disabled={!name.trim() || !phone.trim()}
                >
              <Text style={styles.submitButtonText}>수정완료</Text>
            </Pressable>
          </View>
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
      </View>
    </SafeAreaView>
  );
}

function LabeledInput({ label, placeholder, value, onChangeText }) {
  return (
    <View style={styles.section}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholder={placeholder}
        placeholderTextColor="#A0A5AD"
        style={styles.input}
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
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  headerSpacer: {
    width: 40,
  },
  scroll: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  profileIconContainer: {
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 16,
  },
  profileIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileIconEmoji: {
    fontSize: 50,
  },
  form: {
    marginTop: 16,
  },
  section: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
    marginLeft: 6,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: 'rgba(195,198,204,0.8)',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },
  inputDisabled: {
    backgroundColor: '#F8F9FB',
  },
  inputSpacing: {
    marginBottom: 10,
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
    color: '#A0A5AD',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  birthField: {
    flex: 1,
  },
  inputSm: {
    flex: 1,
    textAlign: 'center',
  },
  birthInput: {
    textAlign: 'center',
  },
  submitButton: {
    height: 48,
    borderRadius: 12,
    backgroundColor: '#111111',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  submitButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  submitButtonPressed: {
    opacity: 0.9,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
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
