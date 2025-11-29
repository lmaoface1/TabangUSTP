import { Stack, useRouter, useSegments } from "expo-router";
import React, { useEffect, useState } from "react";
import { AuthProvider } from "../contexts/AuthContext";
import { NotificationProvider } from "../contexts/NotificationContext";
import { supabase } from "../lib/supabase";

function AppLayout() {
  const [session, setSession] = useState(null);
  const [initialized, setInitialized] = useState(false);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setInitialized(true);
    });

    // Listen for changes (login/logout)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setInitialized(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!initialized) return;

    // Check where the user is currently trying to go
    const inAuthGroup = segments[0] === "(auth)";

    if (session && inAuthGroup) {
      // User is LOGGED IN but on Login/Signup page -> Redirect to Tabs
      router.replace("/(tabs)");
    } else if (!session && !inAuthGroup) {
      // User is LOGGED OUT but trying to access restricted pages -> Redirect to Login
      router.replace("/(auth)/login");
    }
  }, [session, initialized, segments]);

  // Render the Stack only when we've checked auth state to prevent "flashing"
  if (!initialized) return null;

  return (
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
          headerTitleStyle: { color: "#FFFFFF" },
        }}
      />

      <Stack.Screen
        name="createpost/offer"
        options={{
          headerTintColor: "#FFFFFF",
          headerTitle: "Offer Your Skills",
          headerStyle: { backgroundColor: "#19191D" },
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
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <AppLayout />
      </NotificationProvider>
    </AuthProvider>
  );
}
