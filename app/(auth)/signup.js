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
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../contexts/AuthContext";
import authStyles from "../../styles/login-signupStyles";

export default function SignUp() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [loading, setLoading] = useState(false);

  // Form fields
  const [formData, setFormData] = useState({
    schoolId: "",
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    const { schoolId, firstName, lastName, email, password, confirmPassword } = formData;

    if (!schoolId || !firstName || !lastName || !email || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return false;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return false;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return false;
    }

    return true;
  };

  const handleSignUp = async () => {
    if (!validateForm()) return;

    // Use school ID + domain as email for authentication
    const authEmail = `${formData.schoolId}@ustp.edu.ph`;

    setLoading(true);
    const { data, error } = await signUp(authEmail, formData.password);
    setLoading(false);

    if (error) {
      Alert.alert('Sign Up Error', error.message);
    } else {
      // Optionally save additional user data to a profiles table
      // await saveUserProfile(data.user.id, formData);
      
      Alert.alert(
        'Success',
        'Account created successfully! You can now log in.',
        [
          {
            text: 'OK',
            onPress: () => router.replace('/(auth)/login')
          }
        ]
      );
    }
  };

  return (
    <SafeAreaView style={authStyles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1, padding: 20 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={authStyles.logoArea}>
            <View style={authStyles.logoCircle} />
            <Text style={authStyles.appName}>Tabang USTP</Text>
            <Text style={authStyles.tagline}>Create Your Account</Text>
          </View>

          <View style={authStyles.formCard}>
            <Text style={authStyles.welcomeText}>Sign Up</Text>

            {/* School ID */}
            <Text style={authStyles.inputLabel}>School ID Number</Text>
            <TextInput
              style={authStyles.input}
              placeholder="e.g., 2021-12345"
              placeholderTextColor="#A9A9A9"
              value={formData.schoolId}
              onChangeText={(value) => handleInputChange('schoolId', value)}
              editable={!loading}
              autoCapitalize="none"
            />

            {/* First Name */}
            <Text style={authStyles.inputLabel}>First Name</Text>
            <TextInput
              style={authStyles.input}
              placeholder="Enter your first name"
              placeholderTextColor="#A9A9A9"
              value={formData.firstName}
              onChangeText={(value) => handleInputChange('firstName', value)}
              editable={!loading}
            />

            {/* Last Name */}
            <Text style={authStyles.inputLabel}>Last Name</Text>
            <TextInput
              style={authStyles.input}
              placeholder="Enter your last name"
              placeholderTextColor="#A9A9A9"
              value={formData.lastName}
              onChangeText={(value) => handleInputChange('lastName', value)}
              editable={!loading}
            />

            {/* Email (Optional - for notifications) */}
            <Text style={authStyles.inputLabel}>Email (Optional)</Text>
            <TextInput
              style={authStyles.input}
              placeholder="your-email@ustp.edu.ph"
              placeholderTextColor="#A9A9A9"
              keyboardType="email-address"
              value={formData.email}
              onChangeText={(value) => handleInputChange('email', value)}
              editable={!loading}
              autoCapitalize="none"
            />

            {/* Password */}
            <Text style={authStyles.inputLabel}>Password</Text>
            <TextInput
              style={authStyles.input}
              placeholder="At least 6 characters"
              placeholderTextColor="#A9A9A9"
              secureTextEntry={true}
              value={formData.password}
              onChangeText={(value) => handleInputChange('password', value)}
              editable={!loading}
            />

            {/* Confirm Password */}
            <Text style={authStyles.inputLabel}>Confirm Password</Text>
            <TextInput
              style={authStyles.input}
              placeholder="Re-enter your password"
              placeholderTextColor="#A9A9A9"
              secureTextEntry={true}
              value={formData.confirmPassword}
              onChangeText={(value) => handleInputChange('confirmPassword', value)}
              editable={!loading}
            />

            {/* Sign Up Button */}
            <TouchableOpacity
              style={[authStyles.loginButton, loading && { opacity: 0.6 }]}
              onPress={handleSignUp}
              activeOpacity={0.8}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={authStyles.loginButtonText}>Sign Up →</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Go To Login */}
          <View style={authStyles.signupContainer}>
            <Text style={authStyles.signupPrompt}>Already have an account?</Text>
            <TouchableOpacity 
              onPress={() => router.back()}
              disabled={loading}
            >
              <Text style={authStyles.signupLink}>Log in</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}