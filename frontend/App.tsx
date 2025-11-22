import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native";
import Root from "./src/app"; // 친구가 만든 엔트리 경로에 맞게 수정

export default function App() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Root />
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}