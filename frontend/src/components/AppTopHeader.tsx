import React from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';

type Props = {
  title?: string;
  onBack?: () => void;
  right?: React.ReactNode;
};

export default function AppTopHeader({ title = '회원정보', onBack, right }: Props) {
  const handleBack = () => {
    if (typeof onBack === 'function') {
      onBack();
      return;
    }
    // fallback
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <Pressable onPress={handleBack} style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}>
          <Text style={styles.backIcon}>{Platform.OS === 'ios' ? '‹' : '←'}</Text>
        </Pressable>
        <Text numberOfLines={1} style={styles.title}>{title}</Text>
        <View style={styles.right}>{right}</View>
      </View>
      <View style={styles.divider} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingTop: 12,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  backBtn: {
    width: 44,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  pressed: {
    backgroundColor: 'rgba(0,0,0,0.06)',
  },
  backIcon: {
    fontSize: 22,
    color: '#1F2937',
    marginTop: Platform.OS === 'ios' ? -2 : 0,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
  },
  right: {
    width: 44,
    alignItems: 'flex-end',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(0,0,0,0.08)',
  },
});

