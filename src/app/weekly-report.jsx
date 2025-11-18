import React, { useState, useMemo } from 'react';
import { useRouter } from 'expo-router';
import { useUserProfile } from '@/store/userStore';
import { useManuallyRegisteredFriends, useAppRegisteredFriends } from '@/store/friendsStore';
import './weekly-report.css';

export default function WeeklyReportScreen() {
  const router = useRouter();
  const profile = useUserProfile();
  const [activeTab, setActiveTab] = useState('home');
  const [showBottomNav, setShowBottomNav] = useState(false);

  const manuallyRegisteredFriends = useManuallyRegisteredFriends();
  const appRegisteredFriends = useAppRegisteredFriends();

  // 즐겨찾기된 친구 찾기
  const favoriteFriend = useMemo(() => {
    const allFriends = [...manuallyRegisteredFriends, ...appRegisteredFriends];
    return allFriends.find((friend) => friend.isFavorite) || null;
  }, [manuallyRegisteredFriends, appRegisteredFriends]);

  const handleScroll = (event) => {
    const { scrollTop, scrollHeight, clientHeight } = event.target;
    const paddingToBottom = 20;
    const isAtBottom = clientHeight + scrollTop >= scrollHeight - paddingToBottom;
    setShowBottomNav(isAtBottom);
  };

  // 친구 정보에 따라 동적으로 데이터 생성
  const friendName = favoriteFriend?.name || '친구';
  const dangerSignals = favoriteFriend
    ? [
        `${friendName}님과의 궁합이 낮고`,
        '채팅에서의 대화 빈도가 급격히 줄었어요.',
      ]
    : [
        '친구와의 궁합이 낮고',
        '채팅에서의 대화 빈도가 급격히 줄었어요.',
      ];
  const actionGuide = favoriteFriend
    ? [
        `${friendName}님과의 관계 개선을 위해서`,
        '먼저 메시지를 보내보세요',
      ]
    : [
        '친구와의 관계 개선을 위해서',
        '먼저 메시지를 보내보세요',
      ];
  const recommendedMessages = [
    '생각나서 톡했어요 ㅎㅎ 요즘 뭐 재밌는 일 없어요?',
    '요즘 좀 바쁜가 봐요 😊 요즘은 어떻게 지내요?',
  ];

  return (
    <div className="screen">
      <div className="container">
        {/* Header */}
        <div className="header">
          <button onClick={() => router.back()} className="backButton">
            <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="headerTitle">주간리포트</h1>
          <div className="headerSpacer" />
        </div>

        {favoriteFriend ? (
          <div
            className="scroll"
            onScroll={handleScroll}
          >
            <div className="contentContainer">
              {/* User Profile */}
              <div className="userSection">
                <div className="avatarContainer">
                  <div className="avatar" style={{ backgroundColor: favoriteFriend.avatarColor }}>
                    <span className="avatarEmoji">{favoriteFriend.avatarEmoji}</span>
                  </div>
                </div>
                <h2 className="userName">{friendName}</h2>
              </div>

              {/* Danger Signal Card */}
              <div className="card">
                <div className="cardHeader">
                  <div className="iconContainer">
                    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: '#EF4444' }}>
                      <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <h3 className="cardTitle">위험 신호 감지</h3>
                </div>
                <div className="cardContent">
                  {dangerSignals.map((signal, index) => (
                    <p key={index} className="cardText">
                      {signal}
                    </p>
                  ))}
                </div>
              </div>

              {/* Action Guide Card */}
              <div className="card">
                <div className="cardHeader">
                  <div className="iconContainer">
                    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: '#3B82F6' }}>
                      <path d="M16 11V7a4 4 0 0 0-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                  </div>
                  <h3 className="cardTitle">행동 가이드</h3>
                </div>
                <div className="cardContent">
                  {actionGuide.map((guide, index) => (
                    <p key={index} className="cardText">
                      {guide}
                    </p>
                  ))}
                </div>
              </div>

              {/* Recommended Messages Card */}
              <div className="card">
                <div className="cardHeader">
                  <div className="iconContainer">
                    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: '#10B981' }}>
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                  </div>
                  <h3 className="cardTitle">대화 추천 멘트</h3>
                </div>
                <div className="cardContent">
                  {recommendedMessages.map((message, index) => (
                    <div key={index} className="messageItem">
                      <p className="messageText">{message}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="emptyContainer">
            <div className="emptyAvatarContainer">
              <div className="emptyAvatar">
                <svg className="icon large" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: '#3B82F6' }}>
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
            </div>
            <div className="emptyMessageBox">
              <p className="emptyMessageText">주간리포트 대상이 없어요</p>
              <p className="emptyMessageText">대상을 추가해주세요</p>
            </div>
          </div>
        )}

        {/* Bottom Navigation */}
        {showBottomNav && (
          <div className="bottomNav">
          {[
            { id: 'home', icon: 'home' },
            { id: 'profile', icon: 'person' },
            { id: 'chat', icon: 'chat-bubble-outline' },
            { id: 'shop', icon: 'shopping-cart' },
            { id: 'notification', icon: 'notifications-none' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                className="bottomNavItem"
                onClick={() => {
                  if (tab.id === 'home') {
                    router.push('/(tabs)');
                  } else if (tab.id === 'profile') {
                    router.push('/friends');
                  } else {
                    setActiveTab(tab.id);
                  }
                }}
              >
                <svg 
                  className="icon" 
                  viewBox="0 0 24 24" 
                  fill={isActive ? 'currentColor' : 'none'} 
                  stroke="currentColor" 
                  strokeWidth="2"
                  style={{ color: isActive ? '#111827' : '#9CA3AF' }}
                >
                  {tab.icon === 'home' && <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />}
                  {tab.icon === 'person' && <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>}
                  {tab.icon === 'chat-bubble-outline' && <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />}
                  {tab.icon === 'shopping-cart' && <><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" /></>}
                  {tab.icon === 'notifications-none' && <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />}
                </svg>
              </button>
            );
          })}
          </div>
        )}
      </div>
    </div>
  );
}

