import React from 'react';
import { SafeAreaView, View, Text, TextInput, StyleSheet, Pressable, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import AuthHeader from '@/components/AuthHeader';

export default function LoginScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <AuthHeader />

          <View style={styles.form}>
            <Text style={styles.label}>아이디</Text>
            <TextInput
              placeholder="아이디를 입력하세요"
              placeholderTextColor="#A0A5AD"
              style={styles.input}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={styles.label}>비밀번호</Text>
            <TextInput
              placeholder="비밀번호를 입력하세요"
              placeholderTextColor="#A0A5AD"
              style={styles.input}
              secureTextEntry
            />

            <Pressable
              onPress={() => router.push('/signup')}
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.btnPressed]}
            >
              <Text style={styles.primaryBtnText}>로그인</Text>
            </Pressable>

            <Pressable onPress={() => router.push('/signup')}>
              <Text style={styles.link}>회원가입</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  container: { paddingHorizontal: 24, paddingBottom: 32 },
  form: { marginTop: 24 },
  label: { fontSize: 12, color: '#6B7280', marginLeft: 6, marginBottom: 6 },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: 'rgba(195,198,204,0.8)',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#111827',
    marginBottom: 12,
  },
  primaryBtn: {
    height: 48,
    borderRadius: 12,
    backgroundColor: '#0D0D0D',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  btnPressed: { opacity: 0.9 },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  link: { textAlign: 'center', color: '#6F7783', fontSize: 14, marginTop: 14 },
});
