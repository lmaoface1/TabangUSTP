import { Text, View } from "react-native";
import React from "react";
import authStyles from "../../styles/login-signupStyles";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SignUp() {
  return (
    <SafeAreaView style={authStyles.container}>
      <Text>This is the Sign Up page</Text>
    </SafeAreaView>
  );
}
