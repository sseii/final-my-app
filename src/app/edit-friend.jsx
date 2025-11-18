import React, { useState, useEffect } from 'react';
import { SafeAreaView, View, Text, TextInput, StyleSheet, ScrollView, Pressable, Alert, Modal, TouchableOpacity, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { updateFriend, getManuallyRegisteredFriends, getAppRegisteredFriends } from '@/store/friendsStore';

const CATEGORIES = ['친구', '썸녀', '동료', '가족', '지인', '기타'];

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

export default function EditFriendScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  
  const friendId = params.id;
  const isManuallyRegistered = params.isManuallyRegistered === 'true';
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    category: '친구',
    gender: '',
    birthYear: '',
    birthMonth: '',
    birthDay: '',
    residence: '',
  });

  const [friend, setFriend] = useState(null);
  const [showRegionModal, setShowRegionModal] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    
    const friends = isManuallyRegistered ? getManuallyRegisteredFriends() : getAppRegisteredFriends();
    const foundFriend = friends.find((f) => f.id === friendId);
    
    if (foundFriend) {
      setFriend(foundFriend);
      setFormData({
        name: foundFriend.name || '',
        phone: foundFriend.phone || '',
        category: foundFriend.category || '친구',
        gender: foundFriend.gender || '',
        birthYear: foundFriend.birthYear || '',
        birthMonth: foundFriend.birthMonth || '',
        birthDay: foundFriend.birthDay || '',
        residence: foundFriend.residence || '',
      });
    } else {
      Alert.alert('오류', '친구 정보를 찾을 수 없습니다.', [
        {
          text: '확인',
          onPress: () => {
            // 컴포넌트가 마운트된 후에만 네비게이션 수행
            setTimeout(() => {
              try {
                router.back();
              } catch (error) {
                console.error('네비게이션 오류:', error);
              }
            }, 100);
          },
        },
      ]);
    }
  }, [friendId, isManuallyRegistered, isMounted]);

  const formatPhoneNumber = (value) => {
    const cleaned = value.replace(/-/g, '').replace(/\s/g, '');
    if (cleaned.length <= 3) return cleaned;
    if (cleaned.length <= 7) return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7, 11)}`;
  };

  const handlePhoneChange = (value) => {
    const formatted = formatPhoneNumber(value);
    if (formatted.replace(/-/g, '').length <= 11) {
      setFormData(prev => ({ ...prev, phone: formatted }));
    }
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      Alert.alert('경고', '이름을 입력해주세요.');
      return;
    }

    if (!formData.phone.trim()) {
      Alert.alert('경고', '전화번호를 입력해주세요.');
      return;
    }

    const phonePattern = /^010-([\dX]{4})-([\dX]{4})$/;
    if (!phonePattern.test(formData.phone)) {
      Alert.alert('경고', '올바른 전화번호 형식이 아닙니다. (010-XXXX-XXXX 또는 010-1234-5678)');
      return;
    }

    if (!formData.birthYear.trim() || !formData.birthMonth.trim() || !formData.birthDay.trim()) {
      Alert.alert('경고', '생년월일을 모두 입력해주세요.');
      return;
    }

    const birthYearNum = parseInt(formData.birthYear);
    if (isNaN(birthYearNum) || birthYearNum < 2000 || birthYearNum > 2019) {
      Alert.alert('경고', '2000~2019년생만 가능합니다.');
      return;
    }

    const birthMonthNum = parseInt(formData.birthMonth);
    if (isNaN(birthMonthNum) || birthMonthNum < 1 || birthMonthNum > 12) {
      Alert.alert('경고', '월은 1월부터 12월 사이만 입력 가능합니다.');
      return;
    }

    const birthDayNum = parseInt(formData.birthDay);
    if (isNaN(birthDayNum) || birthDayNum < 1 || birthDayNum > 31) {
      Alert.alert('경고', '일은 1일부터 31일 사이만 입력 가능합니다.');
      return;
    }

    if (!friend) {
      Alert.alert('오류', '친구 정보를 찾을 수 없습니다.');
      return;
    }

    try {
      // 전화번호 포맷팅 확인
      const formattedPhone = formatPhoneNumber(formData.phone.trim());
      
      // 업데이트할 친구 정보 구성
      const updatedFriend = {
        ...friend,
        name: formData.name.trim(),
        phone: formattedPhone,
        category: formData.category || '친구',
        gender: formData.gender || '',
        birthYear: formData.birthYear.trim(),
        birthMonth: formData.birthMonth.trim(),
        birthDay: formData.birthDay.trim(),
        residence: formData.residence || '',
      };

      // 친구 정보 업데이트
      updateFriend(updatedFriend, isManuallyRegistered);
      
      // 성공 메시지 표시 후 이전 화면으로 이동
      Alert.alert('성공', '친구 정보가 수정되었습니다.', [
        {
          text: '확인',
          onPress: () => {
            // 안전하게 네비게이션 수행
            try {
              router.back();
            } catch (error) {
              console.error('네비게이션 오류:', error);
            }
          },
        },
      ]);
    } catch (error) {
      Alert.alert('오류', '친구 정보 수정 중 오류가 발생했습니다.');
      console.error('친구 정보 수정 오류:', error);
    }
  };

  if (!friend) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.container}>
          <Text>로딩 중...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable 
            onPress={() => {
              try {
                router.back();
              } catch (error) {
                console.error('네비게이션 오류:', error);
              }
            }} 
            style={styles.backButton}
          >
            <MaterialIcons name="arrow-back" size={24} color="#111827" />
          </Pressable>
          <Text style={styles.headerTitle}>정보 수정</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView 
          style={styles.scroll}
          contentContainerStyle={[styles.contentContainer, { paddingBottom: 100 }]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.avatarSection}>
            <View style={[styles.avatar, { backgroundColor: friend.avatarColor }]}>
              <Text style={styles.avatarEmoji}>{friend.avatarEmoji}</Text>
            </View>
            <Text style={styles.avatarNote}>아바타는 자동으로 생성됩니다</Text>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>이름 *</Text>
            <TextInput
              style={styles.input}
              value={formData.name}
              onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
              placeholder="이름을 입력하세요"
              placeholderTextColor="#A0A5AD"
              maxLength={20}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>전화번호 *</Text>
            <TextInput
              style={styles.input}
              value={formData.phone}
              onChangeText={handlePhoneChange}
              placeholder="010-XXXX-XXXX"
              placeholderTextColor="#A0A5AD"
              keyboardType="phone-pad"
              maxLength={13}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>관계</Text>
            <View style={styles.categoryContainer}>
              {CATEGORIES.map((cat, index) => (
                <Pressable
                  key={cat}
                  style={[
                    styles.categoryButton,
                    formData.category === cat && styles.categoryButtonActive,
                    index < CATEGORIES.length - 1 && { marginRight: 8, marginBottom: 8 }
                  ]}
                  onPress={() => setFormData(prev => ({ ...prev, category: cat }))}
                >
                  <Text style={[
                    styles.categoryButtonText,
                    formData.category === cat && styles.categoryButtonTextActive
                  ]}>
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>성별</Text>
            <View style={styles.radioGroup}>
              {['남자', '여자', ''].map((gender) => (
                <Pressable
                  key={gender || 'none'}
                  style={styles.radio}
                  onPress={() => setFormData(prev => ({ ...prev, gender }))}
                >
                  <View style={styles.radioCircle}>
                    {formData.gender === gender && <View style={styles.radioInner} />}
                  </View>
                  <Text style={styles.radioText}>{gender || '선택 안함'}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>생년월일 *</Text>
            <View style={styles.dateGroup}>
              <TextInput
                style={[styles.input, styles.dateInput]}
                value={formData.birthYear}
                onChangeText={(text) => {
                  const cleaned = text.replace(/\D/g, '');
                  if (cleaned.length <= 4) {
                    setFormData(prev => ({ ...prev, birthYear: cleaned }));
                  }
                }}
                onBlur={() => {
                  const yearNum = parseInt(formData.birthYear);
                  if (formData.birthYear.length === 4) {
                    if (isNaN(yearNum) || yearNum < 2000 || yearNum > 2019) {
                      Alert.alert('알림', '2000~2019년생만 가능합니다.');
                      setFormData(prev => ({ ...prev, birthYear: '' }));
                    }
                  }
                }}
                placeholder="년 (2000~2019)"
                placeholderTextColor="#A0A5AD"
                keyboardType="number-pad"
                maxLength={4}
              />
              <Text style={styles.dateSeparator}>년</Text>
              <TextInput
                style={[styles.input, styles.dateInput]}
                value={formData.birthMonth}
                onChangeText={(text) => {
                  const cleaned = text.replace(/\D/g, '');
                  if (cleaned.length <= 2 && (cleaned === '' || (parseInt(cleaned) >= 1 && parseInt(cleaned) <= 12))) {
                    setFormData(prev => ({ ...prev, birthMonth: cleaned }));
                  }
                }}
                placeholder="월"
                placeholderTextColor="#A0A5AD"
                keyboardType="number-pad"
                maxLength={2}
              />
              <Text style={styles.dateSeparator}>월</Text>
              <TextInput
                style={[styles.input, styles.dateInput]}
                value={formData.birthDay}
                onChangeText={(text) => {
                  const cleaned = text.replace(/\D/g, '');
                  if (cleaned.length <= 2 && (cleaned === '' || (parseInt(cleaned) >= 1 && parseInt(cleaned) <= 31))) {
                    setFormData(prev => ({ ...prev, birthDay: cleaned }));
                  }
                }}
                placeholder="일"
                placeholderTextColor="#A0A5AD"
                keyboardType="number-pad"
                maxLength={2}
              />
              <Text style={styles.dateSeparator}>일</Text>
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>거주지</Text>
            <Pressable
              style={[styles.input, styles.selectInput]}
              onPress={() => setShowRegionModal(true)}
            >
              <Text style={[styles.selectText, !formData.residence && styles.placeholderText]}>
                {formData.residence || '거주지를 선택하세요'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.actions}>
            <Pressable
              style={({ pressed }) => [styles.button, styles.cancelButton, pressed && styles.buttonPressed]}
              onPress={() => {
                try {
                  router.back();
                } catch (error) {
                  console.error('네비게이션 오류:', error);
                }
              }}
            >
              <Text style={styles.cancelButtonText}>취소</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.button, styles.saveButton, pressed && styles.buttonPressed, { marginRight: 0 }]}
              onPress={handleSave}
            >
              <Text style={styles.saveButtonText}>저장</Text>
            </Pressable>
          </View>
        </ScrollView>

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
                    style={[styles.modalOption, formData.residence === region && styles.modalOptionSelected]}
                    onPress={() => {
                      setFormData(prev => ({ ...prev, residence: region }));
                      setShowRegionModal(false);
                    }}
                  >
                    <Text style={[styles.modalOptionText, formData.residence === region && styles.modalOptionTextSelected]}>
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

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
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
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  avatarEmoji: {
    fontSize: 40,
  },
  avatarNote: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  field: {
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
    marginLeft: 4,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: 'rgba(195,198,204,0.8)',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  categoryButtonActive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  categoryButtonText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  categoryButtonTextActive: {
    color: '#FFFFFF',
  },
  radioGroup: {
    flexDirection: 'row',
  },
  radio: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#111827',
  },
  radioText: {
    fontSize: 14,
    color: '#111827',
    marginLeft: 8,
  },
  dateGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateInput: {
    flex: 1,
    textAlign: 'center',
    marginRight: 8,
  },
  dateSeparator: {
    fontSize: 14,
    color: '#6B7280',
    width: 20,
    marginRight: 8,
  },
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
  actions: {
    flexDirection: 'row',
    marginTop: 24,
    marginBottom: 32,
  },
  button: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
  },
  saveButton: {
    backgroundColor: '#111827',
  },
  buttonPressed: {
    opacity: 0.8,
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6B7280',
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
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
