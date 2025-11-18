import { Stack } from "expo-router";
import React from "react";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

      <Stack.Screen
        name="createpost/offer"
        options={{
          headerTintColor: "#FFFFFF",
          headerTitle: "Offer Your Skills",
          headerStyle: {
            backgroundColor: "#19191D",
          },
          headerTitleStyle: {
            color: "#FFFFFF",
            fontSize: 24,
            fontWeight: "700",
          },
        }}
      />

      <Stack.Screen
        name="createpost/request"
        options={{
          headerTintColor: "#FFFFFF",
          headerTitle: "Post a Rquest",
          headerStyle: { backgroundColor: "#19191D" },
          headerTitleStyle: {
            color: "#FFFFFF",
            fontSize: 24,
            fontWeight: "700",
          },
        }}
      />
    </Stack>
  );
}
