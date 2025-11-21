// app/settings/_layout.js
import { Stack } from "expo-router";
// ... (omitted style import)

export default function SettingsLayout() {
  return (
    <Stack
      screenOptions={{
        headerTintColor: "#FFFFFF",
        headerStyle: {
          backgroundColor: "#19191D",
        },
        headerTitleStyle: {
          color: "#FFFFFF",
          fontSize: 24,
          fontWeight: "700",
        },
      }}
    >
      <Stack.Screen name="index" options={{ headerTitle: "Settings" }} />

      <Stack.Screen name="notifs" options={{ headerTitle: "Notifications" }} />

      <Stack.Screen
        name="accountsettings"
        options={{ headerTitle: "Account Settings" }}
      />
      <Stack.Screen
        name="privacysecurity"
        options={{ headerTitle: "Privacy & Security" }}
      />

      <Stack.Screen
        name="helpsupport"
        options={{ headerTitle: "Help & Support" }}
      />

      <Stack.Screen name="about" options={{ headerTitle: "About" }} />
    </Stack>
  );
}
