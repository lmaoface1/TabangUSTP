import {
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Switch,
  Alert,
  Image,
} from "react-native";
import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

export default function PrivacySecurity() {
  const router = useRouter();
  const [isPrivate, setIsPrivate] = useState(false);

  const comingSoon = () => {
    Alert.alert(
      "Coming Soon",
      "This feature will be available in a future update."
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "Are you absolutely sure? This action is irreversible and will permanently delete your account and all associated data.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "I'm Sure, Delete",
          style: "destructive",
          onPress: comingSoon,
        },
      ]
    );
  };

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
          <Text style={styles.headerTitle}>Privacy & Security</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Security</Text>
          <View style={styles.optionsContainer}>
            <TouchableOpacity
              style={[styles.optionItem, { borderBottomWidth: 1 }]}
              onPress={comingSoon}
            >
              <Text style={styles.optionLabel}>Change Password</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
            <View style={styles.optionItem}>
              <Text style={styles.optionLabel}>Two-Factor Authentication</Text>
              <Switch
                trackColor={{ false: "#3e3e3e", true: "#FFC107" }}
                thumbColor={"#f4f3f4"}
                ios_backgroundColor="#3e3e3e"
                onValueChange={comingSoon}
                value={false}
                disabled
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Content & Privacy</Text>
          <View style={styles.optionsContainer}>
            <View style={[styles.optionItem, { borderBottomWidth: 1 }]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.optionLabel}>Private Account</Text>
                <Text style={styles.optionSubtitle}>
                  Only users you approve can see your full profile and works.
                </Text>
              </View>
              <Switch
                trackColor={{ false: "#3e3e3e", true: "#FFC107" }}
                thumbColor={isPrivate ? "#FFC107" : "#f4f3f4"}
                onValueChange={() => setIsPrivate(!isPrivate)}
                value={isPrivate}
              />
            </View>
            <TouchableOpacity
              style={[styles.optionItem, { borderBottomWidth: 1 }]}
              onPress={comingSoon}
            >
              <Text style={styles.optionLabel}>Blocked Accounts</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.optionItem} onPress={comingSoon}>
              <Text style={styles.optionLabel}>Privacy Policy</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Management</Text>
          <View style={styles.optionsContainer}>
            <TouchableOpacity
              style={[styles.optionItem, { borderBottomWidth: 1 }]}
              onPress={comingSoon}
            >
              <Text style={styles.optionLabel}>Download Your Data</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.optionItem}
              onPress={handleDeleteAccount}
            >
              <Text style={[styles.optionLabel, styles.deleteText]}>
                Delete Account
              </Text>
            </TouchableOpacity>
          </View>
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
    borderBottomColor: "#3a3a3a",
  },
  optionLabel: {
    fontSize: 16,
    color: "#ffffff",
    fontWeight: "500",
  },
  optionSubtitle: {
    fontSize: 12,
    color: "#A9A9A9",
    marginTop: 4,
  },
  chevron: {
    fontSize: 20,
    color: "#FFC107",
  },
  deleteText: {
    color: "#ef4444",
  },
});
