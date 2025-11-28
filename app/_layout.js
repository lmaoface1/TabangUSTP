import { Stack } from "expo-router";
import React from "react";
import { AuthProvider } from "../contexts/AuthContext";
import { NotificationProvider } from "../contexts/NotificationContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Stack>
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="admin" options={{ headerShown: false }} />
          <Stack.Screen name="settings" options={{ headerShown: false }} />
          <Stack.Screen name="messageslist" options={{ headerShown: false }} />

          <Stack.Screen
            name="appointments"
            options={{
              headerTitle: "Appointments",
              headerStyle: { backgroundColor: "#121212" },
              headerTintColor: "#FFD700",
              headerTitleStyle: {
                color: "#FFFFFF",
              },
            }}
          />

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
              headerTitle: "Post a Request",
              headerStyle: { backgroundColor: "#19191D" },
              headerTitleStyle: {
                color: "#FFFFFF",
                fontSize: 24,
                fontWeight: "700",
              },
            }}
          />
        </Stack>
      </NotificationProvider>
    </AuthProvider>
  );
}
