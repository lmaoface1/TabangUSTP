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
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../contexts/AuthContext";
import authStyles from "../../styles/login-signupStyles";

export default function Login() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [schoolId, setSchoolId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!schoolId || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    // Convert school ID to email format for Supabase
    const email = `${schoolId}@ustp.edu.ph`;

    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);

    if (error) {
      Alert.alert("Login Error", error.message);
    } else {
      // Navigate to tabs after successful login
      router.replace("/(tabs)");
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

  const [showPassword, setShowPassword] = useState(false);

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
            <View style={authStyles.logoCircle} />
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
                <Text style={{ color: "#A9A9A9" }}>
                  {showPassword ? "🙈" : "👁️"}
                </Text>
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
                <Text style={authStyles.loginButtonText}>Sign In </Text>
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
