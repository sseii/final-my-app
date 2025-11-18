import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useManuallyRegisteredFriends, useAppRegisteredFriends } from '@/store/friendsStore';
import { useUserProfile } from '@/store/userStore';

export default function LocationBasedFriendsScreen() {
  const router = useRouter();
  const userProfile = useUserProfile();
  const manuallyRegisteredFriends = useManuallyRegisteredFriends();
  const appRegisteredFriends = useAppRegisteredFriends();

  // 같은 지역이면서 관계 점수가 높은 친구들 필터링
  const recommendedFriends = useMemo(() => {
    if (!userProfile?.residence) {
      return [];
    }

    const allFriends = [...manuallyRegisteredFriends, ...appRegisteredFriends];
    
    // 같은 지역이면서 관계 점수가 60 이상인 친구들 필터링
    const filtered = allFriends.filter((friend) => {
      const friendResidence = friend.residence || '';
      const userResidence = userProfile.residence || '';
      return friendResidence === userResidence && friendResidence !== '' && friend.score >= 60;
    });

    // 관계 점수 순으로 정렬
    return filtered.sort((a, b) => b.score - a.score);
  }, [userProfile, manuallyRegisteredFriends, appRegisteredFriends]);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={24} color="#111827" />
          </Pressable>
          <Text style={styles.headerTitle}>위치 기반 친구 추천</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView 
          style={styles.scroll}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          {/* 내 프로필 섹션 */}
          <View style={styles.profileSection}>
            <View style={styles.avatarContainer}>
              <View style={[styles.avatar, { backgroundColor: '#FEF3C7' }]}>
                <Text style={styles.avatarEmoji}>
                  {userProfile?.fullName?.[0] || '👤'}
                </Text>
              </View>
            </View>
            <Text style={styles.profileName}>{userProfile?.fullName || '사용자'}</Text>
            <Text style={styles.profileSubtext}>친구한테 보이는 나의 프로필이에요.</Text>
          </View>

          {/* 맞춤 친구 섹션 */}
          <View style={styles.recommendedSection}>
            <Text style={styles.sectionTitle}>맞춤 친구</Text>
            <Text style={styles.sectionDescription}>
              관계 점수가 높고 근처에 있는 친구들을 추천해요
            </Text>

            {recommendedFriends.length > 0 ? (
              <View style={styles.friendsList}>
                {recommendedFriends.map((friend) => (
                  <View key={friend.id} style={[styles.friendCard, { marginBottom: 16 }]}>
                    <View style={[styles.friendAvatar, { backgroundColor: friend.avatarColor }]}>
                      <Text style={styles.friendAvatarEmoji}>{friend.avatarEmoji}</Text>
                    </View>
                    <Text style={styles.friendName}>{friend.name}</Text>
                    <Pressable
                      style={styles.learnMoreButton}
                      onPress={() => {
                        const isManual = manuallyRegisteredFriends.some(f => f.id === friend.id);
                        router.push({
                          pathname: '/friend-detail',
                          params: {
                            id: String(friend.id),
                            isManual: String(isManual),
                          },
                        });
                      }}
                    >
                      <Text style={styles.learnMoreText}>더 알아보기</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.emptyContainer}>
                <View style={styles.emptyIcon}>
                  <Text style={styles.emptyEmoji}>😊</Text>
                </View>
                <Text style={styles.emptyText}>
                  근처에 관계 점수가 높은 친구가 없어요!
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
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
  profileSection: {
    alignItems: 'center',
    marginBottom: 32,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  avatarContainer: {
    marginBottom: 12,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF3C7',
  },
  avatarEmoji: {
    fontSize: 50,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  profileSubtext: {
    fontSize: 14,
    color: '#3B82F6',
  },
  recommendedSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 24,
  },
  friendsList: {
    // gap은 React Native에서 지원하지 않으므로 marginBottom 사용
  },
  friendCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
  },
  friendAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  friendAvatarEmoji: {
    fontSize: 30,
  },
  friendName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  learnMoreButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#111827',
    borderRadius: 8,
  },
  learnMoreText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyEmoji: {
    fontSize: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
});

