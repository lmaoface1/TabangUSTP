import { Text, View, TouchableOpacity } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import settingStyles from "../../styles/settingStyles";

export default function privacysecurity() {
  return (
    <SafeAreaView style={settingStyles.container}>
      <Text style={settingStyles.headerText}>
        THIS IS THE PRIVACY AND SECURITY SCREEN!
      </Text>
    </SafeAreaView>
  );
}
