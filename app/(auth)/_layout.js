import { Stack } from "expo-router";
import React, { useEffect } from "react";
import { useRouter } from "expo-router";
import { supabase } from "../../lib/supabase";
import { checkAndHandleBan } from "../../services/authHelpers";

export default function AuthLayout() {
  const router = useRouter();

  useEffect(() => {
    // Check if user is already logged in and if they're banned
    const checkAuthStatus = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        // User is logged in, check if banned
        await checkAndHandleBan(router);
      }
    };

    checkAuthStatus();

    // Subscribe to auth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          // Check ban status on sign in
          const isBanned = await checkAndHandleBan(router);
          
          if (!isBanned) {
            // Not banned, proceed to main app
            router.replace('/(tabs)');
          }
        }
      }
    );

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  return (
    <Stack>
      <Stack.Screen 
        name="login" 
        options={{ 
          headerShown: false 
        }} 
      />
      <Stack.Screen 
        name="signup" 
        options={{ 
          headerShown: false,
          title: 'Sign Up',
          headerBackTitle: 'Back'
        }} 
      />
    </Stack>
  );
}