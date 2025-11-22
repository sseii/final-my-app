import { Link } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import './modal.css';

export default function ModalScreen() {
  return (
    <ThemedView className="container">
      <ThemedText type="title">This is a modal</ThemedText>
      <Link href="/" className="link">
        <ThemedText type="link">Go to home screen</ThemedText>
      </Link>
    </ThemedView>
  );
}

