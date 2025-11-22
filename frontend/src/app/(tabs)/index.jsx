import React from 'react';
import { SafeAreaView, View, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import SplashCard from '@/components/SplashCard';
import HomeDashboard from '@/components/HomeDashboard';
import { useUserProfile } from '@/store/userStore';

export default function HomeScreen() {
  const router = useRouter();
  const profile = useUserProfile();

  return (
    <SafeAreaView style={styles.screen}>
      {profile ? (
        <HomeDashboard profile={profile} />
      ) : (
        <View style={styles.center}>
          <Pressable
            style={styles.centerButton}
            onPress={() => router.push('/login')}
          >
            <View style={styles.splashContainer}>
              <SplashCard />
            </View>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerButton: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashContainer: {
    pointerEvents: 'none',
  },
});
