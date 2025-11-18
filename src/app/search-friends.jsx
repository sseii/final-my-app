import React, { useState, useMemo } from 'react';
import { SafeAreaView, View, Text, TextInput, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRecentSearches, addRecentSearch, removeRecentSearch } from '@/store/searchStore';

const mockSearchResults = [
  {
    id: '1',
    fullName: '장세이',
    username: 'seizzang_54',
    avatarEmoji: '🧔',
    avatarColor: '#FFE0F2',
  },
  {
    id: '2',
    fullName: '장세이',
    username: 'amy_2347',
    avatarEmoji: '👨',
    avatarColor: '#D1FAE5',
  },
];

export default function SearchFriendsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('friends');
  const [showBottomNav, setShowBottomNav] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const recentSearches = useRecentSearches();
  const insets = useSafeAreaInsets();

  const handleScroll = (event) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const paddingToBottom = 20;
    const isAtBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - paddingToBottom;
    setShowBottomNav(isAtBottom);
  };

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) {
      return [];
    }
    const query = searchQuery.trim().toLowerCase();
    return mockSearchResults.filter(
      (user) =>
        user.fullName.toLowerCase().includes(query) ||
        user.username.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      addRecentSearch(searchQuery.trim());
    }
  };

  const handleRemoveSearch = (name) => {
    removeRecentSearch(name);
  };

  const handleAddFriend = (userId) => {
    console.log('친구 추가:', userId);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.container}>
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
          <View style={styles.searchBar}>
            <MaterialIcons name="search" size={20} color="#9CA3AF" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="대화하고 싶은 친구를 검색해보세요."
              placeholderTextColor="#9CA3AF"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery('')} style={styles.clearButton}>
                <MaterialIcons name="close" size={18} color="#9CA3AF" />
              </Pressable>
            )}
          </View>

          {recentSearches.length > 0 && searchQuery.length === 0 && (
            <View style={styles.recentSearchesSection}>
              <Text style={styles.recentSearchesLabel}>최근검색</Text>
              <View style={styles.recentSearchesContainer}>
                {recentSearches.map((name, index) => (
                  <View key={index} style={styles.recentSearchTag}>
                    <Pressable
                      onPress={() => {
                        setSearchQuery(name);
                        addRecentSearch(name);
                      }}
                      style={styles.recentSearchTextContainer}
                    >
                      <Text style={styles.recentSearchText}>{name}</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => handleRemoveSearch(name)}
                      style={styles.removeButton}
                    >
                      <MaterialIcons name="close" size={16} color="#9CA3AF" />
                    </Pressable>
                  </View>
                ))}
              </View>
            </View>
          )}

          {searchQuery.length > 0 && (
            <View style={styles.resultsArea}>
              {searchResults.length > 0 ? (
                searchResults.map((result) => (
                  <SearchResultItem
                    key={result.id}
                    result={result}
                    onAddFriend={handleAddFriend}
                  />
                ))
              ) : (
                <View style={styles.noResults}>
                  <Text style={styles.noResultsText}>
                    '{searchQuery}'의 검색 결과가 없습니다.
                  </Text>
                  <Pressable
                    style={styles.manualRegisterButton}
                    onPress={() => router.push('/add-friend-manual')}
                  >
                    <Text style={styles.manualRegisterButtonText}>직접 등록하기</Text>
                  </Pressable>
                </View>
              )}
            </View>
          )}
        </ScrollView>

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
                      router.push('/friends');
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
      </View>
    </SafeAreaView>
  );
}

function SearchResultItem({ result, onAddFriend }) {
  return (
    <View style={styles.resultItem}>
      <MaterialIcons name="search" size={20} color="#9CA3AF" style={styles.resultSearchIcon} />
      <View style={[styles.resultAvatar, { backgroundColor: result.avatarColor }]}>
        <Text style={styles.resultAvatarEmoji}>{result.avatarEmoji}</Text>
      </View>
      <View style={styles.resultInfo}>
        <View style={styles.resultNameRow}>
          <Text style={styles.resultName}>{result.fullName}</Text>
          <Text style={styles.resultUsername}>{result.username}</Text>
        </View>
      </View>
      <Pressable
        style={styles.addFriendButton}
        onPress={() => onAddFriend(result.id)}
      >
        <Text style={styles.addFriendButtonText}>친구추가</Text>
      </Pressable>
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
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
  },
  clearButton: {
    padding: 4,
  },
  recentSearchesSection: {
    marginBottom: 24,
  },
  recentSearchesLabel: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 12,
  },
  recentSearchesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  recentSearchTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  recentSearchTextContainer: {
    paddingVertical: 2,
  },
  recentSearchText: {
    fontSize: 13,
    color: '#111827',
  },
  removeButton: {
    padding: 2,
  },
  resultsArea: {
    marginTop: 8,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  resultSearchIcon: {
    marginRight: 12,
  },
  resultAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  resultAvatarEmoji: {
    fontSize: 24,
  },
  resultInfo: {
    flex: 1,
  },
  resultNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resultName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  resultUsername: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  addFriendButton: {
    backgroundColor: '#111827',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  addFriendButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  noResults: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noResultsText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
  },
  manualRegisterButton: {
    backgroundColor: '#111827',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  manualRegisterButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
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
