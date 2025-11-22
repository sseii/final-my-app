import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, Animated, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

// 포춘쿠키 API 호출 함수
async function fetchFortuneCookie() {
  try {
    // 한국어 운세 메시지 목록
    const fortuneMessages = [
      '뜻 밖의 행운이 올 것 같은 날입니다! 기대해 봐도 좋을 것 같습니다.',
      '새로운 기회가 찾아올 것입니다. 준비된 자에게 기회가 온다고 하니 준비하세요.',
      '오늘은 소중한 사람들과의 관계에 집중하세요. 따뜻한 대화가 당신을 기다립니다.',
      '작은 변화가 큰 행운을 가져다 줄 것입니다. 새로운 시도를 해보세요.',
      '인내심이 필요한 하루입니다. 급하게 서두르지 마세요.',
      '오늘은 자신을 돌보는 시간을 가져보세요. 휴식도 중요합니다.',
      '도전을 두려워하지 마세요. 당신은 충분히 강합니다.',
      '주변 사람들의 도움을 받아보세요. 혼자서 모든 것을 해결할 필요는 없습니다.',
    ];
    
    // 랜덤하게 선택
    const randomIndex = Math.floor(Math.random() * fortuneMessages.length);
    return fortuneMessages[randomIndex];
  } catch (error) {
    console.error('포춘쿠키 API 호출 오류:', error);
    // 오류 시 기본 메시지 반환
    return '오늘은 특별한 하루가 될 것입니다. 긍정적인 마음가짐을 유지하세요.';
  }
}

export default function FortuneTodayScreen() {
  const router = useRouter();
  const [selectedCookie, setSelectedCookie] = useState(null);
  const [fortuneMessage, setFortuneMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpened, setIsOpened] = useState(false);
  const [cookieAnimations] = useState([
    new Animated.Value(1),
    new Animated.Value(1),
    new Animated.Value(1),
  ]);
  const [paperAnimation] = useState(new Animated.Value(0));

  const handleCookiePress = async (index) => {
    if (selectedCookie !== null || isLoading) return;

    setSelectedCookie(index);
    setIsLoading(true);

    // 포춘쿠키 열리는 애니메이션
    Animated.sequence([
      Animated.parallel([
        Animated.sequence([
          Animated.timing(cookieAnimations[index], {
            toValue: 1.2,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(cookieAnimations[index], {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]).start();

    // API 호출
    try {
      const message = await fetchFortuneCookie();
      setFortuneMessage(message);
      
      // 메시지를 받은 후 종이 애니메이션 시작
      setTimeout(() => {
        setIsLoading(false);
        setIsOpened(true);
        Animated.timing(paperAnimation, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }).start();
      }, 500);
    } catch (error) {
      console.error('포춘쿠키 메시지 가져오기 실패:', error);
      setFortuneMessage('오늘은 특별한 하루가 될 것입니다. 긍정적인 마음가짐을 유지하세요.');
      setIsLoading(false);
      setIsOpened(true);
      Animated.timing(paperAnimation, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }
  };

  const handleReset = () => {
    setSelectedCookie(null);
    setFortuneMessage('');
    setIsOpened(false);
    cookieAnimations.forEach((anim) => anim.setValue(1));
    paperAnimation.setValue(0);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={24} color="#111827" />
          </Pressable>
          <Text style={styles.headerTitle}>오늘의 운세</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView 
          style={styles.scroll}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          {/* 안내 문구 */}
          <View style={styles.infoSection}>
            <View style={styles.infoIcon}>
              <MaterialIcons name="auto-awesome" size={24} color="#3B82F6" />
            </View>
            <Text style={styles.infoText}>오늘의 운세에 대해 알려드려요!</Text>
          </View>

          {/* 포춘쿠키 선택 영역 */}
          {!isOpened && (
            <View style={styles.cookieSection}>
              <View style={styles.cookieContainer}>
                {[0, 1, 2].map((index) => (
                  <Pressable
                    key={index}
                    onPress={() => handleCookiePress(index)}
                    disabled={isLoading}
                    style={[styles.cookieWrapper, { marginHorizontal: 10, marginVertical: 10 }]}
                  >
                    <Animated.View
                      style={[
                        styles.cookieItem,
                        {
                          transform: [{ scale: cookieAnimations[index] }],
                          opacity: selectedCookie === index ? 0 : 1,
                        },
                      ]}
                    >
                      <View style={styles.cookieCircle}>
                        <Text style={styles.cookieEmoji}>🥠</Text>
                      </View>
                    </Animated.View>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {/* 포춘쿠키 열린 후 종이 */}
          {isOpened && fortuneMessage ? (
            <Animated.View
              style={[
                styles.paperContainer,
                {
                  opacity: paperAnimation,
                  transform: [
                    {
                      translateY: paperAnimation.interpolate({
                        inputRange: [0, 1],
                        outputRange: [50, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.paper}>
                <Text style={styles.paperText}>{fortuneMessage}</Text>
              </View>
            </Animated.View>
          ) : null}

          {/* 안내 문구 2 */}
          {!isOpened && (
            <View style={styles.promptSection}>
              <View style={styles.promptIcon}>
                <MaterialIcons name="smart-toy" size={24} color="#111827" />
              </View>
              <Text style={styles.promptText}>원하는 포춘쿠키를 뽑아주세요.</Text>
            </View>
          )}

          {/* 로딩 표시 */}
          {isLoading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#3B82F6" />
              <Text style={styles.loadingText}>포춘쿠키를 여는 중...</Text>
            </View>
          )}

          {/* 다시 뽑기 버튼 */}
          {isOpened && (
            <Pressable style={styles.resetButton} onPress={handleReset}>
              <Text style={styles.resetButtonText}>다시 뽑기</Text>
            </Pressable>
          )}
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
  infoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
  },
  cookieSection: {
    marginBottom: 32,
  },
  cookieContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    minHeight: 200,
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cookieWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cookieItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cookieCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FCD34D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  cookieEmoji: {
    fontSize: 60,
  },
  promptSection: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    marginBottom: 20,
  },
  promptIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  promptText: {
    flex: 1,
    fontSize: 15,
    color: '#374151',
  },
  paperContainer: {
    marginBottom: 24,
  },
  paper: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 24,
    borderWidth: 2,
    borderColor: '#FCD34D',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  paperText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#78350F',
    textAlign: 'center',
    fontWeight: '500',
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
  resetButton: {
    backgroundColor: '#111827',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

