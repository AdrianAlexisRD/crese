import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { initDatabase } from "./db/database";
import { useAppStore } from "./store/useAppStore";
import { AppNavigator } from "./src/navigation/AppNavigator";

export default function App() {
  const loadAll = useAppStore((s) => s.loadAll);

  useEffect(() => {
    initDatabase().then(() => loadAll());
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <AppNavigator />
    </GestureHandlerRootView>
  );
}
