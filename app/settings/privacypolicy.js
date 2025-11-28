import React from "react";
import {
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

export default function PrivacyPolicy() {
  const router = useRouter();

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
          <Text style={styles.headerTitle}>Privacy Policy</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.content}>
          <Text style={styles.lastUpdated}>Last updated: October 26, 2023</Text>

          <Text style={styles.paragraph}>
            Welcome to Tabang USTP. We are committed to protecting your personal
            information and your right to privacy. If you have any questions or
            concerns about this privacy notice, or our practices with regards
            to your personal information, please contact us at
            support@tabangustp.com.
          </Text>

          <Text style={styles.subheading}>1. INFORMATION WE COLLECT</Text>
          <Text style={styles.paragraph}>
            We collect personal information that you voluntarily provide to us
            when you register on the app, express an interest in obtaining
            information about us or our products and Services, when you
            participate in activities on the app or otherwise when you contact
            us. The personal information we collect includes your name, email
            address, school ID, and any other information you choose to provide.
          </Text>

          <Text style={styles.subheading}>2. HOW WE USE YOUR INFORMATION</Text>
          <Text style={styles.paragraph}>
            We use personal information collected via our app for a variety of
            business purposes described below. We process your personal
            information for these purposes in reliance on our legitimate
            business interests, in order to enter into or perform a contract
            with you, with your consent, and/or for compliance with our legal
            obligations.
          </Text>

          <Text style={styles.subheading}>3. WILL YOUR INFORMATION BE SHARED?</Text>
          <Text style_={styles.paragraph}>
            We only share information with your consent, to comply with laws,
            to provide you with services, to protect your rights, or to fulfill
            business obligations. Your School ID is used for verification
            purposes only and is not shared with other users.
          </Text>

          <Text style={styles.subheading}>4. HOW LONG DO WE KEEP YOUR INFORMATION?</Text>
          <Text style={styles.paragraph}>
            We keep your information for as long as necessary to fulfill the
            purposes outlined in this privacy notice unless otherwise required
            by law.
          </Text>

          <Text style={styles.subheading}>5. CHANGES TO THIS NOTICE</Text>
          <Text style={styles.paragraph}>
            We may update this privacy notice from time to time. The updated
            version will be indicated by an updated "Last updated" date and the
            updated version will be effective as soon as it is accessible.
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
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  lastUpdated: {
    fontSize: 12,
    color: "#A9A9A9",
    marginBottom: 24,
    fontStyle: "italic",
  },
  subheading: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFC107",
    marginTop: 20,
    marginBottom: 8,
  },
  paragraph: {
    fontSize: 15,
    color: "#E5E5EA",
    lineHeight: 24,
  },
});