import { Text, View, TouchableOpacity } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import settingStyles from "../../styles/settingStyles";

export default function notifs() {
  return (
    <SafeAreaView style={settingStyles.container}>
      <Text style={settingStyles.headerText}>
        THIS IS THE NOTIFICATIONS SETTINGS SCREEN!
      </Text>
    </SafeAreaView>
  );
}
