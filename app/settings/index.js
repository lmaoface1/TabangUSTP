import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
} from "react-native";
import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import settingStyles from "../../styles/settingStyles";
import { useRouter } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { getUserProfile } from "../../services/profileService";

export default function SettingsScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const { data } = await getUserProfile();
    if (data) setProfile(data);
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  const settingsOptions = [
    {
      id: "profile",
      icon: "👤",
      label: "Edit Profile",
      subtitle: "Update your photo, name, and bio",
      action: () => router.push("/settings/editprofile"),
    },
    {
      id: "skills",
      icon: "🎯",
      label: "Manage Skills",
      subtitle: "Add or remove your skills",
      action: () => router.push("/settings/manageskills"),
    },
    {
      id: "works",
      icon: "🖼️",
      label: "Featured Works",
      subtitle: "Manage your portfolio",
      action: () => router.push("/settings/featuredworks"),
    },
    {
      id: "account",
      icon: "⚙️",
      label: "Account Settings",
      subtitle: "Email, password, and school ID",
      action: () => router.push("/settings/accountsettings"),
    },
    {
      id: "notifs",
      icon: "🔔",
      label: "Notifications",
      subtitle: "Manage notification preferences",
      action: () => router.push("/settings/notifs"),
    },
    {
      id: "privacy",
      icon: "🔒",
      label: "Privacy & Security",
      subtitle: "Privacy settings and data",
      action: () => router.push("/settings/privacysecurity"),
    },
    {
      id: "help",
      icon: "❓",
      label: "Help & Support",
      subtitle: "FAQs and contact support",
      action: () => router.push("/settings/helpsupport"),
    },
    {
      id: "about",
      icon: "ℹ️",
      label: "About",
      subtitle: "App version and info",
      action: () => router.push("/settings/about"),
    },
  ];

  return (
    <SafeAreaView style={settingStyles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={settingStyles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={settingStyles.backButton}
          >
            <Text style={settingStyles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={settingStyles.headerTitle}>Settings</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Profile Card */}
        <TouchableOpacity
          style={settingStyles.profileCard}
          onPress={() => router.push("/settings/editprofile")}
        >
          <Image
            source={
              profile?.avatar_url
                ? { uri: profile.avatar_url }
                : require("../../assets/john.png")
            }
            style={settingStyles.profileAvatar}
          />
          <View style={settingStyles.profileInfo}>
            <Text style={settingStyles.profileName}>
              {profile?.full_name || "User"}
            </Text>
            <Text style={settingStyles.profileEmail}>
              {profile?.email || ""}
            </Text>
          </View>
          <Text style={settingStyles.chevron}>›</Text>
        </TouchableOpacity>

        {/* Settings Options */}
        <View style={settingStyles.optionsContainer}>
          {settingsOptions.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              style={[
                settingStyles.optionItem,
                index === settingsOptions.length - 1 && {
                  borderBottomWidth: 0,
                },
              ]}
              onPress={item.action}
            >
              <Text style={settingStyles.optionIcon}>{item.icon}</Text>
              <View style={settingStyles.optionInfo}>
                <Text style={settingStyles.optionLabel}>{item.label}</Text>
                <Text style={settingStyles.optionSubtitle}>
                  {item.subtitle}
                </Text>
              </View>
              <Text style={settingStyles.chevron}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={settingStyles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={settingStyles.logoutIcon}>🚪</Text>
          <Text style={settingStyles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
