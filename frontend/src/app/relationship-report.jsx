import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, SafeAreaView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useManuallyRegisteredFriends, useAppRegisteredFriends } from '@/store/friendsStore';
import { useUserProfile } from '@/store/userStore';

// 점수 등급 구분 함수
function getScoreGrade(score) {
  if (score >= 81) return { grade: '매우 좋음', level: 5 };
  if (score >= 61) return { grade: '좋음', level: 4 };
  if (score >= 41) return { grade: '보통', level: 3 };
  if (score >= 21) return { grade: '안 좋음', level: 2 };
  return { grade: '매우 안 좋음', level: 1 };
}

// 점수 구간별 분석 문구 생성
function getScoreAnalysis(score, type) {
  const { grade, level } = getScoreGrade(score);
  
  if (type === 'social') {
    switch (level) {
      case 5:
        return '서로 활발히 소통 중입니다. 이 흐름을 유지하려면 대화보다 \'경청\'의 비중을 조금 늘려보세요.';
      case 4:
        return '소통이 원활한 편입니다. 더 깊은 대화를 나누면 관계가 한층 더 발전할 수 있습니다.';
      case 3:
        return '기본적인 소통은 이루어지고 있습니다. 서로의 관심사를 더 알아가는 시간이 필요합니다.';
      case 2:
        return '소통이 부족한 편입니다. 적극적인 대화 시도가 필요합니다.';
      case 1:
        return '소통이 매우 부족합니다. 서로의 의견을 나누는 시간을 가져보세요.';
      default:
        return '';
    }
  } else if (type === 'deep') {
    switch (level) {
      case 5:
        return '신뢰가 잘 쌓인 관계입니다. 감정 표현에 여유를 두면 더 깊은 관계로 발전할 수 있습니다.';
      case 4:
        return '서로에 대한 신뢰가 쌓이고 있습니다. 진솔한 대화를 통해 더 깊어질 수 있습니다.';
      case 3:
        return '기본적인 신뢰는 형성되어 있습니다. 서로의 마음을 더 열어보는 것이 좋겠습니다.';
      case 2:
        return '신뢰 구축이 필요한 시기입니다. 작은 약속부터 지켜보는 것이 중요합니다.';
      case 1:
        return '신뢰 관계가 매우 부족합니다. 시간을 두고 천천히 신뢰를 쌓아가야 합니다.';
      default:
        return '';
    }
  } else if (type === 'stress') {
    const stressLevel = score <= 20 ? 5 : score <= 40 ? 4 : score <= 60 ? 3 : score <= 80 ? 2 : 1;
    switch (stressLevel) {
      case 5:
        return '관계는 매우 안정적입니다. 서로의 공간을 존중하며 지속적인 관계를 유지하세요.';
      case 4:
        return '관계는 안정적입니다. 가끔 휴식이 필요할 때 서로를 이해해주세요.';
      case 3:
        return '관계는 안정적이지만 피로감이 쌓이는 시점입니다. 대화보다 공간을 잠시 공유하지 않는 여유도 필요합니다.';
      case 2:
        return '스트레스가 조금씩 쌓이고 있습니다. 서로의 감정에 여유를 두는 것이 중요합니다.';
      case 1:
        return '스트레스가 많이 쌓여 있습니다. 충분한 대화와 휴식이 필요합니다.';
      default:
        return '';
    }
  }
  return '';
}

// 음양오행 API 호출 함수
async function fetchCompatibilityAnalysis(userBirth, friendBirth, userGender, friendGender) {
  try {
    const { API_ENDPOINTS } = require('@/config/api');
    
    // YYYY-MM-DD 형식으로 변환
    const formatDate = (year, month, day) => {
      const y = String(year).padStart(4, '0');
      const m = String(month).padStart(2, '0');
      const d = String(day).padStart(2, '0');
      return `${y}-${m}-${d}`;
    };

    // 성별 변환 (남성 -> male, 여성 -> female)
    const convertGender = (gender) => {
      if (gender === '남성' || gender === 'male') return 'male';
      if (gender === '여성' || gender === 'female') return 'female';
      return 'male'; // 기본값
    };

    const userDob = formatDate(userBirth.year, userBirth.month, userBirth.day);
    const friendDob = formatDate(friendBirth.year, friendBirth.month, friendBirth.day);

    const response = await fetch(API_ENDPOINTS.COMPATIBILITY, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user: {
          dob: userDob,
          gender: convertGender(userGender),
        },
        friend: {
          dob: friendDob,
          gender: convertGender(friendGender),
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || 'API 호출 실패');
    }

    const data = await response.json();
    const result = data.result || {};
    
    // 백엔드 응답 형식에 맞게 변환
    return {
      score: result.original_score || 83,
      type: result.analysis?.original?.level || '보통',
      analysis: result.analysis?.original?.description || '기본 분석 결과입니다.',
      finalScore: result.final_score || 83,
      stressScore: result.stress_score || 20,
    };
  } catch (error) {
    console.error('음양오행 API 호출 오류:', error);
    return {
      score: 83,
      type: '보통',
      analysis: '화(火)와 수(水)의 조합으로, 표면적으로는 상극이지만 감정의 균형을 맞추면 상생 효과를 낼 수 있습니다. 서로의 리듬과 표현 방식을 존중한다면 이상적인 궁합을 이룰 수 있으며, 장기적인 신뢰와 친밀감을 쌓을 수 있습니다.',
      finalScore: 83,
      stressScore: 20,
    };
  }
}

export default function RelationshipReportScreen() {
  const router = useRouter();
  const userProfile = useUserProfile();

  const manuallyRegisteredFriends = useManuallyRegisteredFriends();
  const appRegisteredFriends = useAppRegisteredFriends();

  const [compatibilityData, setCompatibilityData] = useState(null);
  const [isLoadingCompatibility, setIsLoadingCompatibility] = useState(false);

  // 별 표시한 친구 찾기 (즐겨찾기 친구)
  const favoriteFriend = useMemo(() => {
    const allFriends = [...manuallyRegisteredFriends, ...appRegisteredFriends];
    return allFriends.find((friend) => friend.isFavorite) || null;
  }, [manuallyRegisteredFriends, appRegisteredFriends]);

  // 관계 리포트 점수 계산
  const relationshipScores = useMemo(() => {
    if (!favoriteFriend) {
      return {
        social: 80,
        deep: 100,
        stress: 40,
      };
    }

    const baseScore = favoriteFriend.score;
    const social = Math.min(100, Math.max(50, baseScore));
    const deep = Math.min(100, Math.max(80, baseScore + Math.floor(Math.random() * 20)));
    const stress = Math.max(0, Math.min(50, 100 - baseScore + Math.floor(Math.random() * 20)));
    
    return {
      social,
      deep,
      stress,
    };
  }, [favoriteFriend]);

  // 사주 궁합 분석 API 호출
  useEffect(() => {
    if (!favoriteFriend || !userProfile) return;

    const userBirth = {
      year: userProfile.birthYear || '',
      month: userProfile.birthMonth || '',
      day: userProfile.birthDay || '',
    };

    const friendBirth = {
      year: favoriteFriend.birthYear || '',
      month: favoriteFriend.birthMonth || '',
      day: favoriteFriend.birthDay || '',
    };

    const userGender = userProfile.gender || '남성';
    const friendGender = favoriteFriend.gender || '남성';

    if (userBirth.year && userBirth.month && userBirth.day && 
        friendBirth.year && friendBirth.month && friendBirth.day) {
      setIsLoadingCompatibility(true);
      fetchCompatibilityAnalysis(userBirth, friendBirth, userGender, friendGender)
        .then((data) => {
          if (data) {
            setCompatibilityData(data);
          }
        })
        .catch((error) => {
          console.error('사주 궁합 분석 오류:', error);
        })
        .finally(() => {
          setIsLoadingCompatibility(false);
        });
    }
  }, [favoriteFriend, userProfile]);

  if (!favoriteFriend) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.backButton}>
              <MaterialIcons name="arrow-back" size={24} color="#111827" />
            </Pressable>
            <Text style={styles.headerTitle}>관계 리포트</Text>
            <View style={styles.headerSpacer} />
          </View>
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>주간리포트 대상이 없어요</Text>
            <Text style={styles.emptySubtext}>대상을 추가해주세요</Text>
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
          <Text style={styles.headerTitle}>관계 리포트</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView 
          style={styles.scroll}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          {/* First Section - Relationship Scores */}
          <View style={styles.scoreSection}>
            <Text style={styles.scoreTitle}>{favoriteFriend.name} 님과의 관계 리포트</Text>
            
            {/* Social Relationship */}
            <View style={styles.scoreItem}>
              <Text style={styles.scoreValue}>{relationshipScores.social}</Text>
              <View style={styles.barContainer}>
                <View 
                  style={[styles.bar, styles.barGray, { width: `${relationshipScores.social}%` }]}
                />
              </View>
              <Text style={styles.scoreLabel}>사회적 관계</Text>
            </View>

            {/* Deep Relationship */}
            <View style={styles.scoreItem}>
              <Text style={styles.scoreValue}>{relationshipScores.deep}</Text>
              <View style={styles.barContainer}>
                <View 
                  style={[styles.bar, styles.barGray, { width: `${relationshipScores.deep}%` }]}
                />
              </View>
              <Text style={styles.scoreLabel}>깊은 관계</Text>
            </View>

            {/* Stress Score */}
            <View style={styles.scoreItem}>
              <Text style={styles.scoreValue}>{relationshipScores.stress}</Text>
              <View style={styles.barContainer}>
                <View 
                  style={[styles.bar, styles.barBlue, { width: `${relationshipScores.stress}%` }]}
                />
              </View>
              <Text style={styles.scoreLabel}>스트레스 점수</Text>
            </View>
          </View>

          {/* Third Section - 사주 궁합 분석 결과 */}
          {userProfile && (
            <View style={styles.compatibilitySection}>
              <Text style={styles.compatibilityTitle}>
                {userProfile.fullName || '사용자'} 님과 {favoriteFriend.name} 님의 사주 궁합 분석 결과
              </Text>
              
              {isLoadingCompatibility ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color="#3B82F6" />
                  <Text style={styles.loadingText}>분석 중...</Text>
                </View>
              ) : compatibilityData ? (
                <>
                  <Text style={styles.compatibilityText}>{compatibilityData.analysis}</Text>
                  <View style={styles.compatibilityScoreContainer}>
                    <Text style={styles.compatibilityScore}>
                      종합 궁합 점수: {compatibilityData.score}점 ({compatibilityData.type})
                    </Text>
                    <MaterialIcons name="trending-up" size={16} color="#EF4444" style={{ marginLeft: 4 }} />
                  </View>
                </>
              ) : (
                <Text style={styles.compatibilityText}>
                  생년월일 정보가 필요합니다. 친구 정보를 수정하여 생년월일을 입력해주세요.
                </Text>
              )}
            </View>
          )}

          {/* Fourth Section - 다차원 점수 기반 분석 */}
          <View style={styles.multidimensionalSection}>
            <Text style={styles.multidimensionalTitle}>다차원 점수 기반 분석</Text>
            
            {/* 1. 사회적 관계 점수 기반 */}
            <View style={styles.multidimensionalItem}>
              <View style={styles.numberCircle}>
                <Text style={styles.numberText}>1</Text>
              </View>
              <View style={styles.multidimensionalContent}>
                <Text style={styles.multidimensionalItemTitle}>사회적 관계 점수 기반</Text>
                <Text style={styles.multidimensionalItemText}>
                  {getScoreAnalysis(relationshipScores.social, 'social')}
                </Text>
              </View>
            </View>

            {/* 2. 깊은 관계 점수 기반 */}
            <View style={styles.multidimensionalItem}>
              <View style={styles.numberCircle}>
                <Text style={styles.numberText}>2</Text>
              </View>
              <View style={styles.multidimensionalContent}>
                <Text style={styles.multidimensionalItemTitle}>깊은 관계 점수 기반</Text>
                <Text style={styles.multidimensionalItemText}>
                  {getScoreAnalysis(relationshipScores.deep, 'deep')}
                </Text>
              </View>
            </View>

            {/* 3. 스트레스 점수 기반 */}
            <View style={styles.multidimensionalItem}>
              <View style={styles.numberCircle}>
                <Text style={styles.numberText}>3</Text>
              </View>
              <View style={styles.multidimensionalContent}>
                <Text style={styles.multidimensionalItemTitle}>스트레스 점수 기반</Text>
                <Text style={styles.multidimensionalItemText}>
                  {getScoreAnalysis(relationshipScores.stress, 'stress')}
                </Text>
              </View>
            </View>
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  scoreSection: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  scoreTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 24,
  },
  scoreItem: {
    marginBottom: 24,
  },
  scoreValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  barContainer: {
    width: '100%',
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    marginBottom: 8,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 4,
  },
  barGray: {
    backgroundColor: '#9CA3AF',
  },
  barBlue: {
    backgroundColor: '#3B82F6',
  },
  scoreLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  compatibilitySection: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  compatibilityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
    lineHeight: 22,
  },
  compatibilityText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 22,
    marginBottom: 16,
  },
  compatibilityScoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  compatibilityScore: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 8,
  },
  multidimensionalSection: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  multidimensionalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 20,
  },
  multidimensionalItem: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  numberCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  numberText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  multidimensionalContent: {
    flex: 1,
  },
  multidimensionalItemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  multidimensionalItemText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
});
