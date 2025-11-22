import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

type Props = {
  onAlarm?: () => void;
  onAttendance?: () => void;
  onProfile?: () => void;
  onSettings?: () => void;
};

export default function HomeHeader({ onAlarm, onAttendance, onProfile, onSettings }: Props) {
  return (
    <View style={styles.container}>
      <HeaderButton label="알림" onPress={onAlarm} icon="🔔" />
      <HeaderButton label="출석체크" onPress={onAttendance} icon="📊" />

      <View style={styles.badge}>
        <View style={styles.badgeLogo}>
          <View style={styles.heart} />
        </View>
        <Text style={styles.badgeText}>나만의{'\n'}관계비서</Text>
      </View>

      <HeaderButton label="회원정보" onPress={onProfile} icon="👤" />
      <HeaderButton label="설정" onPress={onSettings} icon="⚙️" />
    </View>
  );
}

function HeaderButton({ label, onPress, icon }: { label: string; onPress?: () => void; icon: string }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.btn, pressed && styles.pressed]}>
      <Text style={styles.btnIcon}>{icon}</Text>
      <Text style={styles.btnLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 48,
    paddingHorizontal: 12,
    paddingBottom: 8,
    backgroundColor: '#FFFFFF',
  },
  btn: {
    width: 56,
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    backgroundColor: 'rgba(0,0,0,0.06)',
  },
  btnIcon: {
    fontSize: 18,
    marginBottom: 2,
  },
  btnLabel: {
    fontSize: 11,
    color: '#6B7280',
  },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 18,
    backgroundColor: '#FFF6EE',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FAB091',
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 12 },
    shadowRadius: 16,
    elevation: 5,
  },
  badgeLogo: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(249,164,135,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  heart: {
    width: 18,
    height: 12,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    backgroundColor: '#3C9B96',
    transform: [{ rotate: '45deg' }],
  },
  badgeText: {
    textAlign: 'center',
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 11,
    color: '#2F908B',
  },
});

