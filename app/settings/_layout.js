// app/settings/_layout.js
import { Stack } from "expo-router";
// ... (omitted style import)

export default function SettingsLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerTintColor: "#FFFFFF",
          headerTitle: "Settings",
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
        name="notifs"
        options={{
          headerTintColor: "#FFFFFF",
          headerTitle: "Notifications",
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
    </Stack>
  );
}
