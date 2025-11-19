import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Image } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import authStyles from "../../styles/login-signupStyles";

// Placeholder image for the logo (replace with your actual asset path)
const LOGO_PLACEHOLDER = "https://via.placeholder.com/150";

export default function Login() {
  const router = useRouter();
  const [schoolId, setSchoolId] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    console.log("Attempting login with:", schoolId);
    router.replace("/");
  };

  const goToSignUpPage = () => {
    router.push("/signup");
  };

  const goToForgotPassword = () => {
    // router.push("/forgot-password"); wala pa nahimuan
  };

  return (
    <SafeAreaView style={authStyles.container}>
      <View style={authStyles.logoArea}>
        {/*logo/icon*/}
        <View style={authStyles.logoCircle} />

        <Text style={authStyles.appName}>Tabang USTP</Text>
        <Text style={authStyles.tagline}>Where Time is Currency</Text>
      </View>

      {/*Login Card*/}
      <View style={authStyles.formCard}>
        <Text style={authStyles.welcomeText}>Welcome back!</Text>

        {/* School ID Input */}
        <Text style={authStyles.inputLabel}>School ID Number</Text>
        <TextInput
          style={authStyles.input}
          placeholder="Enter Your School ID"
          placeholderTextColor="#A9A9A9"
          keyboardType="numeric"
          value={schoolId}
          onChangeText={setSchoolId}
        />

        {/* Password Input */}
        <Text style={authStyles.inputLabel}>Password</Text>
        <TextInput
          style={authStyles.input}
          placeholder="Enter Your Password"
          placeholderTextColor="#A9A9A9"
          secureTextEntry={true}
          value={password}
          onChangeText={setPassword}
        />

        {/*Forgot Password*/}
        <TouchableOpacity
          style={authStyles.forgotPasswordButton}
          onPress={goToForgotPassword}
        >
          <Text style={authStyles.forgotPasswordText}>Forgot Password?</Text>
        </TouchableOpacity>

        {/*Log In Button*/}
        <TouchableOpacity
          style={authStyles.loginButton}
          onPress={handleLogin}
          activeOpacity={0.8}
        >
          <Text style={authStyles.loginButtonText}>Log In →</Text>
        </TouchableOpacity>
      </View>

      {/*Go To Sign Up*/}
      <View style={authStyles.signupContainer}>
        <Text style={authStyles.signupPrompt}>Don't have an account?</Text>
        <TouchableOpacity onPress={goToSignUpPage}>
          <Text style={authStyles.signupLink}>Sign up</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
