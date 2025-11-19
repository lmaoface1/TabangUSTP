import { Text, View, TouchableOpacity } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import settingStyles from "../../styles/settingStyles";
import { useRouter } from "expo-router";

export default function index() {
  const router = useRouter();

  const handleLogout = () => {
    router.replace("/login");
  };

  const goToNotifications = () => {
    router.push("/settings/notifs");
  };

  return (
    <SafeAreaView style={settingStyles.container}>
      <Text style={settingStyles.headerText}>THIS IS THE SETTINGS SCREEN!</Text>

      <Text style={settingStyles.headerText}>
        TEMPORARY SANI ANG MGA BUTTONS
      </Text>

      <TouchableOpacity
        style={[settingStyles.mainButton, settingStyles.mainButtonColor]}
        onPress={goToNotifications}
      >
        <Text style={settingStyles.buttonText}>Notifications</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[settingStyles.mainButton, settingStyles.mainButtonColor]}
        onPress={handleLogout}
      >
        <Text style={settingStyles.buttonText}>Logout</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
