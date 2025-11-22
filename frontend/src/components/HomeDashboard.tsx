import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HomeHeader from './HomeHeader';
import WeeklyReportModal from './WeeklyReportModal';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useManuallyRegisteredFriends, useAppRegisteredFriends } from '@/store/friendsStore';
import fortuneImage from '../assets/images/fortune.png';
import compatibilityImage from '../assets/images/compatibility.png';
import aiChatbotImage from '../assets/images/ai-chatbot.png';
type Props = {
  profile: any;
};

const friends = [
  { id: '1', name: '오늘도피곤', subtitle: '오늘도피곤', color: '#FFE8C8', emoji: '🧑‍💼' },
  { id: '2', name: '정소광', subtitle: '정소광', color: '#E2F5D8', emoji: '🧑‍🎤' },
  { id: '3', name: '잠만보', subtitle: '잠만보', color: '#DDEBFF', emoji: '😴' },
  { id: '4', name: '혼자왤케잘해', subtitle: '혼자왔니', color: '#FFE0F2', emoji: '🧑‍💻' },
  { id: '5', name: '지금나와', subtitle: '지금나와', color: '#FFF1CE', emoji: '🧑‍🤝‍🧑' },
];

const fortuneCards = [
  { id: 'fortune', title: '오늘의 운세', subtitle: '오늘의 운세는?', background: '#FBECDC', asset: fortuneImage },
  { id: 'compatibility', title: '궁합', subtitle: '친구 정보를 입력해서 궁합을 알아보세요!', background: '#F5EAD8', asset: compatibilityImage },
  { id: 'ai', title: 'AI 챗봇', subtitle: '전문가 AI 챗봇', background: '#FBECDC', asset: aiChatbotImage },
];

export default function HomeDashboard({ profile }: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('home');
  const [showWeeklyReportModal, setShowWeeklyReportModal] = useState(false);
  
  const manuallyRegisteredFriends = useManuallyRegisteredFriends();
  const appRegisteredFriends = useAppRegisteredFriends();

  // 즐겨찾기 친구 찾기
  const favoriteFriend = useMemo(() => {
    const allFriends = [...manuallyRegisteredFriends, ...appRegisteredFriends];
    return allFriends.find((friend) => friend.isFavorite) || null;
  }, [manuallyRegisteredFriends, appRegisteredFriends]);

  return (
    <View style={styles.container}>
      <HomeHeader 
        onProfile={() => router.push('/profile')} 
        onSettings={() => router.push('/settings')}
        onAttendance={() => router.push('/attendance')}
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.greeting}>
          {profile.fullName ? `${profile.fullName}님을 위한` : '당신을 위한'} 맞춤 리포트
        </Text>

        <Pressable
          onPress={() => {
            if (favoriteFriend) {
              setShowWeeklyReportModal(true);
            } else {
              router.push('/weekly-report');
            }
          }}
          style={({ pressed }) => [styles.heroCard, pressed && styles.heroCardPressed]}
        >
          <View>
            <Text style={styles.heroTitle}>주간리포트</Text>
            <Text style={styles.heroSubtitle}>이번 주의 관계 온도를 확인해보세요</Text>
          </View>
          <Text style={styles.heroEmoji}>📅</Text>
        </Pressable>

        <SectionHeader 
          title="위치 기반 친구 추천" 
          actionLabel="더보기" 
          onActionPress={() => router.push('/location-based-friends' as any)}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {friends.map((friend) => (
            <Pressable key={friend.id} style={styles.friendCard}>
              <View style={[styles.friendAvatar, { backgroundColor: friend.color }]}>
                <Text style={styles.friendAvatarEmoji}>{friend.emoji}</Text>
              </View>
              <Text style={styles.friendName}>{friend.name}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <SectionHeader title="사주" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
        >
          {fortuneCards.map((card) => (
            <Pressable
              key={card.id}
              style={[styles.fortuneCard, { backgroundColor: card.background }]}
              onPress={() => {
                if (card.id === 'fortune') {
                  router.push('/fortune-today' as any);
                } else if (card.id === 'compatibility') {
                  router.push('/relationship-report' as any);
                }
              }}
            >
              <Image source={card.asset} style={styles.fortuneImage} />
              <Text style={styles.fortuneTitle}>{card.title}</Text>
              <Text style={styles.fortuneSubtitle}>{card.subtitle}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={{ height: 80 }} />
      </ScrollView>
      
      <BottomNavigationBar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Weekly Report Modal */}
      <WeeklyReportModal
        visible={showWeeklyReportModal}
        friendName={favoriteFriend?.name || '친구'}
        onClose={() => setShowWeeklyReportModal(false)}
        onComplete={(chatCount: number) => {
          setShowWeeklyReportModal(false);
          router.push('/weekly-report');
        }}
      />
    </View>
  );
}

function SectionHeader({ title, actionLabel, onActionPress }: { title: string; actionLabel?: string; onActionPress?: () => void }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {actionLabel ? (
        <Pressable onPress={onActionPress}>
          <Text style={styles.sectionAction}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

type BottomNavigationBarProps = {
  activeTab: string;
  onTabChange: (tab: string) => void;
};

function BottomNavigationBar({ activeTab, onTabChange }: BottomNavigationBarProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const tabs = [
    { id: 'home', icon: 'home', label: '홈' },
    { id: 'profile', icon: 'person', label: '프로필' },
    { id: 'chat', icon: 'chat-bubble-outline', label: '채팅' },
    { id: 'shop', icon: 'shopping-cart', label: '쇼핑' },
    { id: 'notification', icon: 'notifications-none', label: '알림' },
  ];

  return (
    <View style={[styles.bottomNav, { 
      bottom: -insets.bottom,
      paddingBottom: insets.bottom + 8,
    }]}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <Pressable
            key={tab.id}
            style={styles.bottomNavItem}
            onPress={() => {
              if (tab.id === 'profile') {
                router.push('/friends');
              } else {
                onTabChange(tab.id);
              }
            }}
          >
            <MaterialIcons
              name={tab.icon as any}
              size={24}
              color={isActive ? '#111827' : '#9CA3AF'}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scroll: {
    flex: 1,
  },
  contentContainer: {
    paddingTop: 40,
    paddingBottom: 100,
    paddingHorizontal: 20,
  },
  greeting: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginTop: 0,
    marginBottom: 16,
  },
  heroCard: {
    borderRadius: 20,
    padding: 20,
    backgroundColor: '#FBC4B4',
    marginBottom: 28,
    shadowColor: '#F49C9C',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroCardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#6B3A2E',
  },
  heroSubtitle: {
    marginTop: 8,
    fontSize: 14,
    color: '#6B3A2E',
  },
  heroEmoji: {
    fontSize: 38,
    marginLeft: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  sectionAction: {
    fontSize: 13,
    color: '#6B7280',
  },
  horizontalList: {
    paddingBottom: 8,
    gap: 12,
  },
  friendCard: {
    width: 88,
    alignItems: 'center',
    gap: 8,
  },
  friendAvatar: {
    width: 72,
    height: 72,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  friendAvatarEmoji: {
    fontSize: 30,
  },
  friendName: {
    fontSize: 12,
    color: '#4B5563',
  },
  fortuneCard: {
    width: 160,
    padding: 16,
    borderRadius: 18,
    alignItems: 'center',
    gap: 12,
  },
  fortuneImage: {
    width: 80,
    height: 80,
    resizeMode: 'contain',
  },
  fortuneTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#4B2C20',
    marginBottom: 8,
  },
  fortuneSubtitle: {
    fontSize: 12,
    color: '#4B2C20',
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 8,
    paddingBottom: 8,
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

