import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function AuthHeader() {
  return (
    <View style={styles.container}>
      <View style={styles.safe} />
      <View style={styles.badge}>
        <View style={styles.logoBox}>
          <View style={styles.heart} />
        </View>
        <Text style={styles.title}>나만의{'\n'}관계비서</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  safe: {
    height: 40,
  },
  badge: {
    width: 112,
    height: 112,
    borderRadius: 24,
    backgroundColor: '#FFF6EE',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FAB091',
    shadowOpacity: 0.28,
    shadowOffset: { width: 0, height: 18 },
    shadowRadius: 20,
    elevation: 6,
  },
  logoBox: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(249,164,135,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  heart: {
    width: 28,
    height: 18,
    backgroundColor: '#3C9B96',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    transform: [{ rotate: '45deg' }],
  },
  title: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 15,
    color: '#2F908B',
  },
});

