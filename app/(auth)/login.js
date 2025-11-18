import { Text, TouchableOpacity, View } from "react-native";
import React from "react";
import authStyles from "../../styles/login-signupStyles";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Login() {
  const router = useRouter();

  const goToHomePage = () => {
    router.push("/");
  };
  const goToSignUpPage = () => {
    router.push("/signup");
  };

  return (
    <SafeAreaView style={authStyles.container}>
      <Text>This is the Login Page (TEMPORARY)</Text>
      <TouchableOpacity
        style={[authStyles.mainButton, authStyles.mainButtonColor]}
        onPress={goToSignUpPage}
      >
        <Text style={authStyles.buttonText}>Go to Sign Up Page</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[authStyles.mainButton, authStyles.mainButtonColor]}
        onPress={goToHomePage}
      >
        <Text style={authStyles.buttonText}>Go to Home Page</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
