import {
  Text,
  View,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Linking,
} from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Constants from "expo-constants";

export default function About() {
  const router = useRouter();
  const appVersion = Constants.expoConfig.version;

  const handleLinkPress = (url) => {
    Linking.openURL(url).catch((err) =>
      console.error("Failed to open URL:", err)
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
          <Text style={styles.headerTitle}>About</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.content}>
          <Image
            source={require("../../assets/logo.png")}
            style={styles.logo}
          />
          <Text style={styles.appName}>Tabang USTP</Text>
          <Text style={styles.appVersion}>Version {appVersion}</Text>

          <Text style={styles.description}>
            A peer-to-peer service exchange platform exclusively for the USTP
            community. Offer your skills, earn Time Credits, and get help from
            fellow students and faculty.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Developers</Text>
          <View style={styles.optionsContainer}>
            <View style={[styles.optionItem, { borderBottomWidth: 1 }]}>
              <Text style={styles.optionLabel}>Arabela Grace Colaster</Text>
            </View>
            <View style={[styles.optionItem, { borderBottomWidth: 1 }]}>
              <Text style={styles.optionLabel}>Von Ivann Lagumbay</Text>
            </View>
            <View style={[styles.optionItem, { borderBottomWidth: 1 }]}>
              <Text style={styles.optionLabel}>James Patrick Olaivar</Text>
            </View>
            <View style={[styles.optionItem, { borderBottomWidth: 1 }]}>
              <Text style={styles.optionLabel}>John Roland Samblacenio</Text>
            </View>
            <View style={styles.optionItem}>
              <Text style={styles.optionLabel}>Jan Mark Torres</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Legal</Text>
          <View style={styles.optionsContainer}>
            <TouchableOpacity
              style={[styles.optionItem, { borderBottomWidth: 1 }]}
              onPress={() => router.push("/settings/privacysecurity")}
            >
              <Text style={styles.optionLabel}>Privacy Policy</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.optionItem}
              onPress={() => handleLinkPress("https://example.com/terms")}
            >
              <Text style={styles.optionLabel}>Terms of Service</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.footerText}>
          © {new Date().getFullYear()} Tabang USTP. All Rights Reserved.
        </Text>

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
  content: {
    alignItems: "center",
    paddingHorizontal: 40,
    paddingVertical: 24,
  },
  logo: {
    width: 90,
    height: 90,
    borderRadius: 20,
    marginBottom: 16,
  },
  appName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  appVersion: {
    fontSize: 14,
    color: "#A9A9A9",
    marginTop: 4,
    marginBottom: 16,
  },
  description: {
    fontSize: 15,
    color: "#E5E5EA",
    textAlign: "center",
    lineHeight: 22,
  },
  section: {
    marginTop: 16,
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
    fontSize: 16,
    color: "#A9A9A9",
  },
  chevron: {
    fontSize: 20,
    color: "#FFC107",
  },
  footerText: {
    marginTop: 32,
    fontSize: 12,
    color: "#A9A9A9",
    textAlign: "center",
  },
});
