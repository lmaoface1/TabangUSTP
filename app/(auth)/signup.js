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
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../contexts/AuthContext";
import authStyles from "../../styles/login-signupStyles";

export default function SignUp() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [loading, setLoading] = useState(false);

  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    schoolId: "",
    firstName: "",
    lastName: "",
    password: "",
    confirmPassword: "",
  });

  // SHOW/HIDE PASSWORD STATES
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    const { schoolId, firstName, lastName } = formData;

    if (!schoolId || !firstName || !lastName) {
      Alert.alert("Error", "Please fill in all fields");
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

    const { error } = await signUp(authEmail, formData.password, {
      first_name: formData.firstName.trim(),
      last_name: formData.lastName.trim(),
      school_id: formData.schoolId,
    });

    setLoading(false);

    if (error) {
      Alert.alert("Sign Up Error", error.message);
    } else {
      Alert.alert(
        "Success",
        "Account created successfully! You can now log in.",
        [{ text: "OK", onPress: () => router.replace("/(auth)/login") }]
      );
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
                <Text style={authStyles.inputLabel}>School ID Number</Text>
                <TextInput
                  style={authStyles.input}
                  placeholder="e.g., 2021-12345"
                  placeholderTextColor="#A9A9A9"
                  value={formData.schoolId}
                  onChangeText={(value) => handleInputChange("schoolId", value)}
                  autoCapitalize="none"
                />

                <Text style={authStyles.inputLabel}>First Name</Text>
                <TextInput
                  style={authStyles.input}
                  placeholder="Enter your first name"
                  placeholderTextColor="#A9A9A9"
                  value={formData.firstName}
                  onChangeText={(value) =>
                    handleInputChange("firstName", value)
                  }
                  autoCapitalize="words"
                />

                <Text style={authStyles.inputLabel}>Last Name</Text>
                <TextInput
                  style={authStyles.input}
                  placeholder="Enter your last name"
                  placeholderTextColor="#A9A9A9"
                  value={formData.lastName}
                  onChangeText={(value) => handleInputChange("lastName", value)}
                  autoCapitalize="words"
                />

                <TouchableOpacity
                  style={[
                    authStyles.loginButton,
                    {
                      marginTop: 25,
                      flexDirection: "row",
                    },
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
                    style={authStyles.input}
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

                {/* CONFIRM PASSWORD */}
                <Text style={authStyles.inputLabel}>Confirm Password</Text>
                <View style={{ position: "relative" }}>
                  <TextInput
                    style={authStyles.input}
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
