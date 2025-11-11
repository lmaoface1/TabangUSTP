import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import React from "react";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
