import { Text, TouchableOpacity, FlatList } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import settingStyles from "../../styles/settingStyles";
import { useRouter } from "expo-router";

export default function SettingsScreen() {
  const router = useRouter();

  const settingsOptions = [
    {
      id: "1",
      label: "Account Settings",
      action: () => router.push("/settings/accountsettings"),
    },
    {
      id: "2",
      label: "Notifications",
      action: () => router.push("/settings/notifs"),
    },
    {
      id: "3",
      label: "Privacy & Security",
      action: () => router.push("/settings/privacysecurity"),
    },
    {
      id: "4",
      label: "Help & Support",
      action: () => router.push("/settings/helpsupport"),
    },
    { id: "5", label: "About", action: () => router.push("/settings/about") },
    { id: "6", label: "Logout", action: () => router.replace("/login") },
  ];

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[settingStyles.mainButton, settingStyles.mainButtonColor]}
      onPress={item.action}
    >
      <Text style={settingStyles.buttonText}>{item.label}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={settingStyles.container}>
      <FlatList
        data={settingsOptions}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ gap: 5 }}
      />
    </SafeAreaView>
  );
}
