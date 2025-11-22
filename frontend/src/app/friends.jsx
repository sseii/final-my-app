import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, NativeSyntheticEvent, NativeScrollEvent, Alert, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useManuallyRegisteredFriends, useAppRegisteredFriends, toggleFavorite } from '@/store/friendsStore';
import WeeklyReportModal from '@/components/WeeklyReportModal';

export default function FriendsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('friends');
  const [showBottomNav, setShowBottomNav] = useState(false);
  const [showWeeklyReportModal, setShowWeeklyReportModal] = useState(false);
  const [selectedFriend, setSelectedFriend] = useState(null);
  const insets = useSafeAreaInsets();
  const [showAddFriendModal, setShowAddFriendModal] = useState(false);

  const handleScroll = (event) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const paddingToBottom = 20;
    const isAtBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - paddingToBottom;
    setShowBottomNav(isAtBottom);
  };

  const manuallyRegisteredFriends = useManuallyRegisteredFriends();
  const appRegisteredFriends = useAppRegisteredFriends();

  // 즐겨찾기 친구 찾기
  const favoriteFriend = useMemo(() => {
    const allFriends = [...manuallyRegisteredFriends, ...appRegisteredFriends];
    return allFriends.find((friend) => friend.isFavorite) || null;
  }, [manuallyRegisteredFriends, appRegisteredFriends]);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={24} color="#111827" />
          </Pressable>
          <Text style={styles.headerTitle}>친구</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.contentContainer, { paddingBottom: 100 }]}
          showsVerticalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          {/* Add Friend Section */}
          <Pressable 
            style={styles.addFriendSection}
            onPress={() => setShowAddFriendModal(true)}
          >
            <View style={styles.addButton}>
              <MaterialIcons name="add" size={24} color="#111827" />
            </View>
            <Text style={styles.addFriendText}>친구 검색 및 추가</Text>
            <MaterialIcons name="chevron-right" size={24} color="#9CA3AF" />
          </Pressable>

          {/* Manually Registered Friends */}
          <View style={styles.section}>
            <Pressable style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>직접 등록 친구</Text>
              <MaterialIcons name="chevron-right" size={20} color="#9CA3AF" />
            </Pressable>
            {manuallyRegisteredFriends.map((friend) => (
              <FriendItem 
                key={friend.id} 
                friend={friend} 
                isManuallyRegistered={true}
                onWeeklyReport={(friend) => {
                  setSelectedFriend(friend);
                  setShowWeeklyReportModal(true);
                }}
              />
            ))}
          </View>

          {/* App Registered Friends */}
          <View style={styles.section}>
            <Pressable style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>어플 등록 친구</Text>
              <MaterialIcons name="chevron-right" size={20} color="#9CA3AF" />
            </Pressable>
            {appRegisteredFriends.map((friend) => (
              <FriendItem 
                key={friend.id} 
                friend={friend} 
                isManuallyRegistered={false}
                onWeeklyReport={(friend) => {
                  setSelectedFriend(friend);
                  setShowWeeklyReportModal(true);
                }}
              />
            ))}
          </View>
        </ScrollView>

        {/* Bottom Navigation */}
        {showBottomNav && (
          <View style={[styles.bottomNav, { 
            bottom: insets.bottom,
            paddingBottom: 8,
          }]}>
          {[
            { id: 'home', icon: 'home' },
            { id: 'friends', icon: 'person' },
            { id: 'chat', icon: 'chat-bubble-outline' },
            { id: 'shop', icon: 'shopping-cart' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <Pressable
                key={tab.id}
                style={styles.bottomNavItem}
                onPress={() => {
                  if (tab.id === 'home') {
                    router.push('/(tabs)');
                  } else if (tab.id === 'friends') {
                    setActiveTab('friends');
                  }
                }}
              >
                <MaterialIcons
                  name={tab.icon}
                  size={24}
                  color={isActive ? '#111827' : '#9CA3AF'}
                />
              </Pressable>
            );
          })}
          </View>
        )}

        {/* 친구 추가 방식 선택 모달 */}
        <Modal
          visible={showAddFriendModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowAddFriendModal(false)}
        >
          <Pressable
            style={{
              flex: 1,
              backgroundColor: 'rgba(0,0,0,0.4)',
              justifyContent: 'center',
              alignItems: 'center',
            }}
            onPress={() => setShowAddFriendModal(false)}
          >
            <View
              style={{
                width: '80%',
                backgroundColor: '#FFFFFF',
                borderRadius: 16,
                padding: 20,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '700',
                  color: '#111827',
                  marginBottom: 16,
                  textAlign: 'center',
                }}
              >
                친구 추가 방식 선택
              </Text>

              {/* 회원 검색/추가 */}
              <Pressable
                style={{
                  paddingVertical: 12,
                  borderRadius: 10,
                  backgroundColor: '#111827',
                  marginBottom: 10,
                  alignItems: 'center',
                }}
                onPress={() => {
                  setShowAddFriendModal(false);
                  router.push('/search-friends');      // ✅ 회원 친구 검색 및 추가
                }}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>
                  회원 친구 검색 및 추가
                </Text>
              </Pressable>

              {/* 수동 친구 등록 */}
              <Pressable
                style={{
                  paddingVertical: 12,
                  borderRadius: 10,
                  backgroundColor: '#F3F4F6',
                  alignItems: 'center',
                }}
                onPress={() => {
                  setShowAddFriendModal(false);
                  router.push('/add-friend-manual');   // ✅ 수동 등록 화면
                }}
              >
                <Text style={{ color: '#111827', fontWeight: '600' }}>
                  직접 친구 등록
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Modal>

        {/* Weekly Report Modal */}
        <WeeklyReportModal
          visible={showWeeklyReportModal}
          friendName={selectedFriend?.name || favoriteFriend?.name || '친구'}
          onClose={() => {
            setShowWeeklyReportModal(false);
            setSelectedFriend(null);
          }}
          onComplete={(chatCount) => {
            setShowWeeklyReportModal(false);
            setSelectedFriend(null);
            router.push('/weekly-report');
          }}
        />
      </View>
    </SafeAreaView>
  );
}

function FriendItem({ 
  friend, 
  isManuallyRegistered,
  onWeeklyReport 
}) {
  const router = useRouter();
  const handleToggleFavorite = () => {
    const success = toggleFavorite(friend.id, isManuallyRegistered);
    if (!success) {
      Alert.alert('경고', '주간리포트 설정은 한 명만 가능합니다.');
    }
  };

  return (
    <View style={styles.friendItem}>
      <View style={[styles.avatar, { backgroundColor: friend.avatarColor }]}>
        <Text style={styles.avatarEmoji}>{friend.avatarEmoji}</Text>
      </View>
      <View style={styles.friendInfo}>
        <View style={styles.friendHeader}>
          <Text style={styles.friendCategory}>{friend.category} {friend.score}</Text>
          <Pressable style={styles.favoriteButton} onPress={handleToggleFavorite}>
            <MaterialIcons
              name={friend.isFavorite ? 'star' : 'star-border'}
              size={20}
              color={friend.isFavorite ? '#FBBF24' : '#9CA3AF'}
            />
          </Pressable>
        </View>
        <Text style={styles.friendName}>{friend.name}</Text>
        <Text style={styles.friendPhone}>{friend.phone}</Text>
        <View style={styles.actionButtons}>
          <Pressable 
            style={styles.actionButton}
            onPress={() => {
              router.push('/relationship-report');
            }}
          >
            <Text style={styles.actionButtonText}>관계리포트</Text>
          </Pressable>
          <Pressable 
            style={styles.actionButton}
            onPress={() => {
              if (onWeeklyReport) {
                onWeeklyReport(friend);
              } else {
                router.push('/weekly-report');
              }
            }}
          >
            <Text style={styles.actionButtonText}>주간리포트</Text>
          </Pressable>
          <Pressable 
            style={[styles.actionButton, styles.actionButtonLast]}
            onPress={() => {
              router.push({
                pathname: '/edit-friend',
                params: {
                  id: friend.id,
                  isManuallyRegistered: isManuallyRegistered.toString(),
                },
              });
            }}
          >
            <Text style={styles.actionButtonText}>정보 수정</Text>
          </Pressable>
        </View>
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
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  addFriendSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  addFriendText: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingVertical: 4,
  },
  sectionTitle: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  friendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarEmoji: {
    fontSize: 28,
  },
  friendInfo: {
    flex: 1,
  },
  friendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  friendCategory: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  friendName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  friendPhone: {
    fontSize: 13,
    color: '#9CA3AF',
    marginBottom: 12,
  },
  actionButtons: {
    flexDirection: 'row',
  },
  actionButton: {
    backgroundColor: '#111827',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  actionButtonLast: {
    marginRight: 0,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  favoriteButton: {
    padding: 4,
  },
  bottomNav: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 8,
    justifyContent: 'space-around',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    minHeight: 60,
  },
  bottomNavItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
});
