import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function SplashCard() {
  return (
    <View style={styles.card}>
      <View style={styles.iconBox}>
        <View style={styles.heart} />
      </View>
      <Text style={styles.title}>
        나만의{'\n'}관계비서
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 176,
    height: 176,
    borderRadius: 32,
    backgroundColor: '#FFF6EE',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FAB091',
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 30 },
    shadowRadius: 30,
    elevation: 8,
  },
  iconBox: {
    width: 82,
    height: 82,
    borderRadius: 22,
    backgroundColor: 'rgba(249,164,135,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  heart: {
    width: 44,
    height: 28,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    backgroundColor: '#3C9B96',
    transform: [{ rotate: '45deg' }],
  },
  title: {
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 26,
    color: '#2F908B',
  },
});

