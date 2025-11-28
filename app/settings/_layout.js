import { Stack } from "expo-router";

export default function SettingsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="editprofile" />
      <Stack.Screen name="manageskills" />
      <Stack.Screen name="featuredworks" />
      <Stack.Screen name="accountsettings" />
      <Stack.Screen
        name="notifs"
        options={{
          headerShown: true,
          headerTitle: "Notifications",
          headerTransparent: false,
          headerStyle: { backgroundColor: "#19191D" },
          headerTintColor: "#FFF",
          headerShadowVisible: false,
        }}
      />
      <Stack.Screen name="privacysecurity" />
      <Stack.Screen name="helpsupport" />
      <Stack.Screen name="about" />
      <Stack.Screen name="changepassword" />
      <Stack.Screen name="privacypolicy" />
    </Stack>
  );
}
