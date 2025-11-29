import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../contexts/AuthContext";
import { createClient } from "@supabase/supabase-js";
import { supabase } from "../../lib/supabase";
import authStyles from "../../styles/login-signupStyles";

export default function SignUp() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    schoolId: "",
    firstName: "",
    lastName: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({
    schoolId: "",
    firstName: "",
    lastName: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleInputChange = (field, value) => {
    let newErrors = { ...errors };

    // 1. School ID Validator
    if (field === "schoolId") {
      if (/[^0-9]/.test(value)) {
        newErrors.schoolId = "School ID must contain only numbers";
      } else {
        newErrors.schoolId = "";
      }
    }

    // 2. Name Validator
    if (field === "firstName" || field === "lastName") {
      if (/[^a-zA-Z\s]/.test(value)) {
        newErrors[field] = "Name should only contain letters";
      } else {
        newErrors[field] = "";
      }
    }

    // 3. Password Validator
    if (field === "password") {
      if (value.length > 0 && value.length < 6) {
        newErrors.password = "Password is too short";
      } else {
        newErrors.password = "";
      }
    }

    // 4. Confirm Password Match
    if (field === "confirmPassword") {
      if (value !== formData.password) {
        newErrors.confirmPassword = "Passwords do not match";
      } else {
        newErrors.confirmPassword = "";
      }
    }

    setErrors(newErrors);
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    const { schoolId, firstName, lastName } = formData;

    if (!schoolId || !firstName || !lastName) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    if (errors.schoolId || errors.firstName || errors.lastName) {
      Alert.alert("Error", "Please fix the errors highlighted in red.");
      return;
    }

    if (schoolId.length < 10 || schoolId.length > 10) {
      Alert.alert("Error", "School ID must be exactly 10 digits");
      return;
    }
    if (firstName.trim().length < 2) {
      Alert.alert("Error", "First name must be at least 2 characters");
      return;
    }
    if (lastName.trim().length < 2) {
      Alert.alert("Error", "Last name must be at least 2 characters");
      return;
    }

    setStep(2);
  };

  const handleSignUp = async () => {
    const { password, confirmPassword } = formData;

    if (!password || !confirmPassword) {
      Alert.alert("Error", "Please fill in all password fields");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    const authEmail = `${formData.schoolId}@ustp.edu.ph`;
    setLoading(true);

    try {
      const tempSupabase = createClient(
        supabase.supabaseUrl,
        supabase.supabaseKey,
        {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false,
          },
        }
      );

      //Sign Up in Auth System
      const { data, error } = await tempSupabase.auth.signUp({
        email: authEmail,
        password: formData.password,
        options: {
          data: {
            first_name: formData.firstName.trim(),
            last_name: formData.lastName.trim(),
            school_id: formData.schoolId,
          },
        },
      });

      if (error) {
        setLoading(false);
        if (error.message.includes("rate limit")) {
          Alert.alert(
            "Too Many Attempts",
            "You are signing up too fast. Please wait a while before trying again."
          );
        } else if (error.message.includes("already registered")) {
          Alert.alert(
            "Account Exists",
            "This School ID is already registered. Please Log In."
          );
        } else {
          Alert.alert("Sign Up Error", error.message);
        }
        return; //Stop here if signup failed
      }

      // Upsert into Public Table ---
      if (data && data.user) {
        const { error: dbError } = await tempSupabase.from("profiles").upsert([
          {
            id: data.user.id,
            school_id: formData.schoolId,
            first_name: formData.firstName.trim(),
            last_name: formData.lastName.trim(),
          },
        ]);

        if (dbError) {
          console.error("Database Insert/Update Error:", dbError);
        }
      }

      setLoading(false);

      Alert.alert(
        "Success",
        "Account created successfully! You can now log in with your School ID.",
        [{ text: "OK", onPress: () => router.replace("/(auth)/login") }]
      );
    } catch (err) {
      setLoading(false);
      console.error(err);
      Alert.alert("Error", "An unexpected error occurred.");
    }
  };

  const goToLogin = () => {
    router.push("/(auth)/login");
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
            <Text style={[authStyles.welcomeText, { marginBottom: 10 }]}>
              {step === 1 ? "Personal Details" : "Set Password"}
            </Text>

            {/* STEP 1 */}
            {step === 1 && (
              <>
                {/* SCHOOL ID */}
                <Text style={authStyles.inputLabel}>School ID Number</Text>
                <TextInput
                  style={[
                    authStyles.input,
                    errors.schoolId
                      ? { borderColor: "red", borderWidth: 1 }
                      : {},
                  ]}
                  placeholder="e.g., 202112345"
                  placeholderTextColor="#A9A9A9"
                  value={formData.schoolId}
                  onChangeText={(value) => handleInputChange("schoolId", value)}
                  autoCapitalize="none"
                  keyboardType="default"
                />
                {errors.schoolId ? (
                  <Text style={authStyles.errorText}>{errors.schoolId}</Text>
                ) : null}

                {/* FIRST NAME */}
                <Text style={authStyles.inputLabel}>First Name</Text>
                <TextInput
                  style={[
                    authStyles.input,
                    errors.firstName
                      ? { borderColor: "red", borderWidth: 1 }
                      : {},
                  ]}
                  placeholder="Enter your first name"
                  placeholderTextColor="#A9A9A9"
                  value={formData.firstName}
                  onChangeText={(value) =>
                    handleInputChange("firstName", value)
                  }
                  autoCapitalize="words"
                />
                {errors.firstName ? (
                  <Text style={authStyles.errorText}>{errors.firstName}</Text>
                ) : null}

                {/* LAST NAME */}
                <Text style={authStyles.inputLabel}>Last Name</Text>
                <TextInput
                  style={[
                    authStyles.input,
                    errors.lastName
                      ? { borderColor: "red", borderWidth: 1 }
                      : {},
                  ]}
                  placeholder="Enter your last name"
                  placeholderTextColor="#A9A9A9"
                  value={formData.lastName}
                  onChangeText={(value) => handleInputChange("lastName", value)}
                  autoCapitalize="words"
                />
                {errors.lastName ? (
                  <Text style={authStyles.errorText}>{errors.lastName}</Text>
                ) : null}

                <TouchableOpacity
                  style={[
                    authStyles.loginButton,
                    { marginTop: 25, flexDirection: "row" },
                  ]}
                  onPress={handleNext}
                  activeOpacity={0.8}
                >
                  <Text style={authStyles.loginButtonText}>Next</Text>
                  <Image
                    source={require("../../assets/right-arrow.png")}
                    style={authStyles.rightarrow}
                  />
                </TouchableOpacity>
              </>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <>
                {/* PASSWORD */}
                <Text style={authStyles.inputLabel}>Password</Text>
                <View style={{ position: "relative" }}>
                  <TextInput
                    style={[
                      authStyles.input,
                      errors.password
                        ? { borderColor: "red", borderWidth: 1 }
                        : {},
                    ]}
                    placeholder="At least 6 characters"
                    placeholderTextColor="#A9A9A9"
                    secureTextEntry={!showPassword}
                    value={formData.password}
                    onChangeText={(value) =>
                      handleInputChange("password", value)
                    }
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
                {errors.password ? (
                  <Text style={authStyles.errorText}>{errors.password}</Text>
                ) : null}

                {/* CONFIRM PASSWORD */}
                <Text style={authStyles.inputLabel}>Confirm Password</Text>
                <View style={{ position: "relative" }}>
                  <TextInput
                    style={[
                      authStyles.input,
                      errors.confirmPassword
                        ? { borderColor: "red", borderWidth: 1 }
                        : {},
                    ]}
                    placeholder="Re-enter your password"
                    placeholderTextColor="#A9A9A9"
                    secureTextEntry={!showConfirmPassword}
                    value={formData.confirmPassword}
                    onChangeText={(value) =>
                      handleInputChange("confirmPassword", value)
                    }
                    editable={!loading}
                  />
                  <TouchableOpacity
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{ position: "absolute", right: 12, top: 18 }}
                  >
                    <Image
                      style={authStyles.showpassIcon}
                      source={
                        showConfirmPassword
                          ? require("../../assets/authIcons/noshowpassword.png")
                          : require("../../assets/authIcons/showpassword.png")
                      }
                    />
                  </TouchableOpacity>
                </View>
                {errors.confirmPassword ? (
                  <Text style={authStyles.errorText}>
                    {errors.confirmPassword}
                  </Text>
                ) : null}

                {/* Back Button */}
                <TouchableOpacity
                  onPress={() => setStep(1)}
                  disabled={loading}
                  style={{
                    alignSelf: "flex-start",
                    marginTop: 15,
                    flexDirection: "row",
                    paddingLeft: 5,
                  }}
                >
                  <Image
                    source={require("../../assets/left-arrow.png")}
                    style={authStyles.leftarrow}
                  />
                  <Text style={{ color: "#FFC107", fontWeight: "600" }}>
                    Back to details
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    authStyles.loginButton,
                    loading && { opacity: 0.6 },
                    { marginTop: 25 },
                  ]}
                  onPress={handleSignUp}
                  activeOpacity={0.8}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={authStyles.loginButtonText}>Sign Up</Text>
                  )}
                </TouchableOpacity>
              </>
            )}
          </View>

          <View style={authStyles.signupContainer}>
            <Text style={authStyles.signupPrompt}>
              Already have an account?
            </Text>
            <TouchableOpacity onPress={goToLogin} disabled={loading}>
              <Text style={authStyles.signupLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
