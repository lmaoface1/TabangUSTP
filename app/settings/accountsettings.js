import {
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Image,
  ActivityIndicator,
} from "react-native";
import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { getUserProfile } from "../../services/profileService";

export default function AccountSettings() {
  const router = useRouter();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      const { data } = await getUserProfile();
      if (data) setProfile(data);
      setLoading(false);
    };
    loadProfile();
  }, []);

  const comingSoon = () => {
    Alert.alert(
      "Coming Soon",
      "This feature will be available in a future update."
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFC107" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Image
              source={require("../../assets/left-arrow.png")}
              style={styles.backIcon}
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Account Settings</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Email Address</Text>
          <View style={styles.optionsContainer}>
            <View style={styles.optionItem}>
              <Text style={styles.optionLabel}>Email</Text>
              <Text style={styles.optionValue}>{user?.email}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security</Text>
          <View style={styles.optionsContainer}>
            <TouchableOpacity style={styles.optionItem} onPress={comingSoon}>
              <Text style={styles.optionLabel}>Change Password</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>School Identification</Text>
          <View style={styles.optionsContainer}>
            <View style={styles.optionItem}>
              <Text style={styles.optionLabel}>School ID</Text>
              <Text style={styles.optionValue}>{profile?.school_id}</Text>
            </View>
          </View>
          <Text style={styles.infoText}>
            Your School ID is used for verification and cannot be changed.
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#19191D",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  backIcon: {
    width: 20,
    height: 20,
    marginRight: 15,
    tintColor: "#FFC107",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#ffffff",
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#A9A9A9",
    marginBottom: 8,
    textTransform: "uppercase",
  },
  optionsContainer: {
    backgroundColor: "#2C2C2E",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#3a3a3a",
  },
  optionItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  optionLabel: {
    fontSize: 16,
    color: "#ffffff",
    fontWeight: "500",
  },
  optionValue: {
    fontSize: 16,
    color: "#A9A9A9",
  },
  chevron: {
    fontSize: 20,
    color: "#FFC107",
  },
  infoText: {
    fontSize: 13,
    color: "#A9A9A9",
    marginTop: 12,
    paddingHorizontal: 4,
  },
});
