import { Text, View, TouchableOpacity } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import settingStyles from "../../styles/settingStyles";

export default function AccountSettings() {
  return (
    <SafeAreaView style={settingStyles.container}>
      <Text style={settingStyles.headerText}>
        THIS IS THE ACCOUNT SETTINGS SCREEN!
      </Text>
    </SafeAreaView>
  );
}
