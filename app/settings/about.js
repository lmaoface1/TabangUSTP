import { Text, View, TouchableOpacity } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import settingStyles from "../../styles/settingStyles";

export default function About() {
  return (
    <SafeAreaView style={settingStyles.container}>
      <Text style={settingStyles.headerText}>THIS IS THE About SCREEN!</Text>
    </SafeAreaView>
  );
}
