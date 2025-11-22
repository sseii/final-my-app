import React, { useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Pressable, 
  SafeAreaView, 
  NativeSyntheticEvent, 
  NativeScrollEvent,
  Alert
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useManuallyRegisteredFriends, useAppRegisteredFriends } from '@/store/friendsStore';
import { useUserProfile } from '@/store/userStore';

// 궁합 점수 계산 함수
function calculateCompatibilityScore(userProfile, friend) {
  if (!userProfile || !friend) return 0;

  let score = 50; // 기본 점수

  // 관계 점수 기반 (친구의 관계 점수 활용)
  if (friend.score) {
    score += friend.score * 0.4; // 관계 점수의 40% 반영
  }

  // 같은 지역이면 가점
  if (userProfile.residence && friend.residence && userProfile.residence === friend.residence) {
    score += 10;
  }

  // 생년월일이 있으면 추가 계산 (간단한 계산)
  if (userProfile.birthYear && friend.birthYear) {
    const userYear = parseInt(userProfile.birthYear);
    const friendYear = parseInt(friend.birthYear);
    const ageDiff = Math.abs(userYear - friendYear);
    
    // 나이 차이가 적을수록 가점
    if (ageDiff <= 2) score += 5;
    else if (ageDiff <= 5) score += 3;
  }

  return Math.min(100, Math.max(0, Math.round(score)));
}

// 관계비서의 한마디 생성
function getSecretaryMessage(compatibilityScore) {
  if (compatibilityScore >= 90) {
    return `두 분의 궁합이 ${compatibilityScore}점이에요 👋 서로 매우 잘 통할 것 같아요. 지금 대화를 시작해보세요!`;
  } else if (compatibilityScore >= 80) {
    return `두 분의 궁합이 ${compatibilityScore}점이에요 👋 서로 잘 통할 것 같아요. 지금 대화를 시작해보세요!`;
  } else if (compatibilityScore >= 70) {
    return `두 분의 궁합이 ${compatibilityScore}점이에요 👋 괜찮은 궁합이에요. 대화를 나눠보세요!`;
  } else if (compatibilityScore >= 60) {
    return `두 분의 궁합이 ${compatibilityScore}점이에요 👋 서로 이해하려는 노력이 필요해요.`;
  } else {
    return `두 분의 궁합이 ${compatibilityScore}점이에요 👋 서로 다른 점을 이해하고 존중하면 좋은 관계가 될 수 있어요.`;
  }
}

export default function FriendDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const userProfile = useUserProfile();
  const manuallyRegisteredFriends = useManuallyRegisteredFriends();
  const appRegisteredFriends = useAppRegisteredFriends();

  const friend = useMemo(() => {
    const isManual = params.isManual === 'true';
    const allFriends = isManual ? manuallyRegisteredFriends : appRegisteredFriends;
    return allFriends.find((f) => f.id === params.id) || null;
  }, [params.id, params.isManual, manuallyRegisteredFriends, appRegisteredFriends]);

  const compatibilityScore = useMemo(() => {
    return calculateCompatibilityScore(userProfile, friend);
  }, [userProfile, friend]);

  const secretaryMessage = useMemo(() => {
    return getSecretaryMessage(compatibilityScore);
  }, [compatibilityScore]);

  if (!friend) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.backButton}>
              <MaterialIcons name="arrow-back" size={24} color="#111827" />
            </Pressable>
            <Text style={styles.headerTitle}>친구 정보</Text>
            <View style={styles.headerSpacer} />
          </View>
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>친구 정보를 찾을 수 없습니다.</Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={24} color="#111827" />
          </Pressable>
          <Text style={styles.headerTitle}>친구 정보</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView 
          style={styles.scroll}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          {/* 프로필 아바타 */}
          <View style={styles.avatarSection}>
            <View style={[styles.avatar, { backgroundColor: friend.avatarColor }]}>
              <Text style={styles.avatarEmoji}>{friend.avatarEmoji}</Text>
            </View>
          </View>

          {/* 친구 정보 */}
          <View style={styles.infoSection}>
            <InfoRow label="성별" value={friend.gender || '미입력'} />
            <InfoRow label="이름" value={friend.name} />
            <InfoRow 
              label="생년월일" 
              value={
                friend.birthYear && friend.birthMonth && friend.birthDay
                  ? `${friend.birthYear}년 ${friend.birthMonth}월 ${friend.birthDay}일`
                  : '미입력'
              } 
            />
            <InfoRow label="거주지" value={friend.residence || '미입력'} />
            <InfoRow label="궁합 점수" value={`${compatibilityScore}점`} />
          </View>

          {/* 관계비서의 한마디 */}
          <View style={styles.messageSection}>
            <Text style={styles.messageLabel}>관계비서의 한 마디</Text>
            <View style={styles.messageBox}>
              <Text style={styles.messageText}>{secretaryMessage}</Text>
            </View>
          </View>

          {/* 채팅 버튼 */}
          <Pressable style={styles.chatButton}>
            <Text style={styles.chatButtonText}>채팅</Text>
          </Pressable>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <View style={styles.infoValueContainer}>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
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
  avatarSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: {
    fontSize: 60,
  },
  infoSection: {
    marginBottom: 24,
  },
  infoRow: {
    marginBottom: 16,
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  infoValueContainer: {
    height: 48,
    borderWidth: 1,
    borderColor: 'rgba(195,198,204,0.8)',
    borderRadius: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  infoValue: {
    fontSize: 15,
    color: '#111827',
  },
  messageSection: {
    marginBottom: 24,
  },
  messageLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  messageBox: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#374151',
  },
  chatButton: {
    backgroundColor: '#111827',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
  },
});

