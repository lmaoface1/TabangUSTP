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
  StyleSheet,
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

  const [errors, setErrors] = useState({ schoolId: "", password: "" });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validateInputs = () => {
    let valid = true;
    let newErrors = { schoolId: "", password: "" };

    if (!schoolId) {
      newErrors.schoolId = "School ID is required";
      valid = false;
    } else if (!/^\d+$/.test(schoolId)) {
      newErrors.schoolId = "School ID must contain only numbers";
      valid = false;
    } else if (schoolId.length < 5) {
      newErrors.schoolId = "School ID must be at least 5 digits";
      valid = false;
    }

    if (!password) {
      newErrors.password = "Password is required";
      valid = false;
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleLogin = async () => {
    if (!validateInputs()) {
      return;
    }

    const email = `${schoolId}@ustp.edu.ph`;
    setLoading(true);

    try {
      const { error } = await signIn(email, password);

      if (error) {
        Alert.alert("Login Error", error.message);
        setLoading(false);
        return;
      }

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
          await supabase.auth.signOut();
          setLoading(false);
          Alert.alert(
            "Account Banned",
            "Your account has been banned. Please contact support."
          );
          return;
        }
      }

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

            {/* School ID Input */}
            <Text style={authStyles.inputLabel}>School ID Number</Text>
            <TextInput
              style={[
                authStyles.input,
                errors.schoolId ? { borderColor: "red", borderWidth: 1 } : {},
              ]}
              placeholder="Enter Your School ID"
              placeholderTextColor="#A9A9A9"
              keyboardType="numeric"
              value={schoolId}
              onChangeText={(text) => {
                setSchoolId(text);
                // Clear errors as user types
                if (errors.schoolId) setErrors({ ...errors, schoolId: "" });
              }}
              editable={!loading}
              autoCapitalize="none"
            />
            {/* Error Message for School ID */}
            {errors.schoolId ? (
              <Text style={authStyles.errorText}>{errors.schoolId}</Text>
            ) : null}

            {/* Password Input */}
            <Text style={authStyles.inputLabel}>Password</Text>
            <View style={{ position: "relative" }}>
              <TextInput
                style={[
                  authStyles.input,
                  errors.password ? { borderColor: "red", borderWidth: 1 } : {},
                ]}
                placeholder="Enter Your Password"
                placeholderTextColor="#A9A9A9"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password) setErrors({ ...errors, password: "" });
                }}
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
            {/* Error Message for Password */}
            {errors.password ? (
              <Text style={authStyles.errorText}>{errors.password}</Text>
            ) : null}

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
