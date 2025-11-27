import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../lib/supabase";
import authStyles from "../../styles/login-signupStyles";

export default function Login() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [schoolId, setSchoolId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!schoolId || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    // Convert school ID to email format for Supabase
    const email = `${schoolId}@ustp.edu.ph`;

    setLoading(true);

    try {
      const { error } = await signIn(email, password);

      if (error) {
        Alert.alert("Login Error", error.message);
        setLoading(false);
        return;
      }

      // ✅ Check if user is banned
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        if (profile?.role === "banned") {
          // User is banned - sign them out
          await supabase.auth.signOut();
          setLoading(false);
          Alert.alert(
            "Account Banned",
            "Your account has been banned. Please contact support at support@ustp.edu.ph for more information."
          );
          return;
        }
      }

      // Navigate to tabs after successful login
      setLoading(false);
      router.replace("/(tabs)");
    } catch (error) {
      console.error("Login error:", error);
      setLoading(false);
      Alert.alert("Error", "An unexpected error occurred during login");
    }
  };

  const goToSignUpPage = () => {
    router.push("/(auth)/signup");
  };

  const goToForgotPassword = () => {
    Alert.alert(
      "Coming Soon",
      "Forgot password feature will be available soon"
    );
  };

  return (
    <SafeAreaView style={authStyles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? -100 : -30}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={authStyles.logoArea}>
            <Image
              source={require("../../assets/logo.png")}
              style={authStyles.logoCircle}
            />
            <Text style={authStyles.appName}>Tabang USTP</Text>
            <Text style={authStyles.tagline}>Where Time is Currency</Text>
          </View>

          <View style={authStyles.formCard}>
            <Text style={authStyles.welcomeText}>Welcome back!</Text>

            <Text style={authStyles.inputLabel}>School ID Number</Text>
            <TextInput
              style={authStyles.input}
              placeholder="Enter Your School ID"
              placeholderTextColor="#A9A9A9"
              keyboardType="default"
              value={schoolId}
              onChangeText={setSchoolId}
              editable={!loading}
              autoCapitalize="none"
            />

            <Text style={authStyles.inputLabel}>Password</Text>

            <View style={{ position: "relative" }}>
              <TextInput
                style={authStyles.input}
                placeholder="Enter Your Password"
                placeholderTextColor="#A9A9A9"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                editable={!loading}
              />

              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={{ position: "absolute", right: 12, top: 18 }}
              >
                <Image
                  style={authStyles.showpassIcon}
                  source={
                    showPassword
                      ? require("../../assets/authIcons/noshowpassword.png")
                      : require("../../assets/authIcons/showpassword.png")
                  }
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={authStyles.forgotPasswordButton}
              onPress={goToForgotPassword}
              disabled={loading}
            >
              <Text style={authStyles.forgotPasswordText}>
                Forgot Password?
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[authStyles.loginButton, loading && { opacity: 0.6 }]}
              onPress={handleLogin}
              activeOpacity={0.8}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={authStyles.loginButtonText}>Sign In</Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={authStyles.signupContainer}>
            <Text style={authStyles.signupPrompt}>Don't have an account?</Text>
            <TouchableOpacity onPress={goToSignUpPage} disabled={loading}>
              <Text style={authStyles.signupLink}>Sign up</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
