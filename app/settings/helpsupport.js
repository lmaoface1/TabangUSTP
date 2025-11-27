import {
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Linking,
  Alert,
  Image,
} from "react-native";
import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

const faqs = [
  {
    category: "General Questions",
    questions: [
      {
        id: "g1",
        question: "What is Tabang USTP?",
        answer:
          "Tabang USTP is a peer-to-peer service exchange platform for the USTP community. Users can offer their skills in exchange for 'Time Credits' or request services from others using their credits.",
      },
      {
        id: "g2",
        question: "What are Time Credits?",
        answer:
          "Time Credits are the in-app currency. You earn them by providing services to others and spend them to get services you need. One credit typically represents one hour of work, but this can be negotiated between users.",
      },
      {
        id: "g3",
        question: "Who can use this app?",
        answer:
          "The app is exclusively for students, faculty, and staff of USTP. You need a valid USTP school ID to register and create an account.",
      },
      {
        id: "g4",
        question: "Is the app free to use?",
        answer:
          "Yes, Tabang USTP is completely free to download and use. The economy is based on the exchange of Time Credits, not real money.",
      },
    ],
  },
  {
    category: "Transactions & Services",
    questions: [
      {
        id: "t1",
        question: "How do I post a service request?",
        answer:
          'Go to the "Requests" tab and tap the "+" button. Fill in the details of the service you need, set the number of credits you are offering, and post it. Other users can then make offers to complete your request.',
      },
      {
        id: "t2",
        question: "How do I offer my skills?",
        answer:
          'Go to the "Offers" tab to browse service requests from other users. If you find a request you can fulfill, tap on it to make an offer.',
      },
      {
        id: "t3",
        question: "What happens when a transaction is completed?",
        answer:
          "Once the service provider marks the transaction as complete, the agreed-upon Time Credits are automatically transferred from the requester's account to the provider's account. The requester can then rate the service.",
      },
      {
        id: "t4",
        question: "Can I cancel a transaction?",
        answer:
          'Yes, a requester can cancel a "pending" request at any time. A provider can decline a request. Once a transaction is "in progress," it cannot be canceled through the app. Please contact support if there is an issue.',
      },
      {
        id: "t5",
        question: "What if I have a dispute with another user?",
        answer:
          "We encourage users to communicate and resolve issues directly. If a resolution cannot be reached, please contact our support team with the transaction details, and we will mediate the situation.",
      },
    ],
  },
  {
    category: "Account & Profile",
    questions: [
      {
        id: "a1",
        question: "How do I change my password?",
        answer:
          'You can change your password in "Settings" > "Privacy & Security" > "Change Password".',
      },
      {
        id: "a2",
        question: "How do I add or remove skills from my profile?",
        answer:
          'Go to "Settings" > "Manage Skills". Here you can browse and add new skills or remove existing ones from your profile.',
      },
      {
        id: "a3",
        question: "What is a 'Private Account'?",
        answer:
          "By enabling the 'Private Account' option in your Privacy & Security settings, only users you approve will be able to see your full profile and featured works.",
      },
      {
        id: "a4",
        question: "How can I delete my account?",
        answer:
          'You can request account deletion under "Settings" > "Privacy & Security" > "Delete Account". Please be aware that this action is permanent and cannot be undone.',
      },
    ],
  },
];

const FAQItem = ({ item, isExpanded, onPress }) => (
  <View style={styles.faqItemContainer}>
    <TouchableOpacity style={styles.questionContainer} onPress={onPress}>
      <Text style={styles.questionText}>{item.question}</Text>
      <Text style={styles.chevron}>{isExpanded ? "−" : "+"}</Text>
    </TouchableOpacity>
    {isExpanded && (
      <View style={styles.answerContainer}>
        <Text style={styles.answerText}>{item.answer}</Text>
      </View>
    )}
  </View>
);

export default function HelpSupport() {
  const router = useRouter();
  const [expandedId, setExpandedId] = useState(null);

  const handleContactSupport = () => {
    Linking.openURL(
      "mailto:support@tabangustp.com?subject=App Support Request"
    );
  };

  const comingSoon = () => {
    Alert.alert(
      "Coming Soon",
      "This feature will be available in a future update."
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
          <Text style={styles.headerTitle}>Help & Support</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
          {faqs.map((category) => (
            <View key={category.category} style={styles.categoryContainer}>
              <Text style={styles.categoryTitle}>{category.category}</Text>
              <View style={styles.optionsContainer}>
                {category.questions.map((item) => (
                  <FAQItem
                    key={item.id}
                    item={item}
                    isExpanded={expandedId === item.id}
                    onPress={() =>
                      setExpandedId(expandedId === item.id ? null : item.id)
                    }
                  />
                ))}
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Support</Text>
          <View style={styles.optionsContainer}>
            <TouchableOpacity
              style={[styles.optionItem, { borderBottomWidth: 1 }]}
              onPress={handleContactSupport}
            >
              <Text style={styles.optionIcon}>✉️</Text>
              <Text style={styles.optionLabel}>Email Support</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.optionItem} onPress={comingSoon}>
              <Text style={styles.optionIcon}>💬</Text>
              <Text style={styles.optionLabel}>Live Chat</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#19191D" },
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
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#ffffff" },
  section: { marginTop: 24, paddingHorizontal: 20 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#A9A9A9",
    marginBottom: 12,
    textTransform: "uppercase",
  },
  categoryContainer: { marginBottom: 24 },
  categoryTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFC107",
    marginBottom: 12,
  },
  optionsContainer: {
    backgroundColor: "#2C2C2E",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#3a3a3a",
  },
  faqItemContainer: { borderBottomWidth: 1, borderBottomColor: "#3a3a3a" },
  questionContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  questionText: {
    flex: 1,
    fontSize: 16,
    color: "#ffffff",
    fontWeight: "500",
    marginRight: 10,
  },
  answerContainer: { paddingHorizontal: 16, paddingBottom: 16, paddingTop: 4 },
  answerText: { fontSize: 14, color: "#A9A9A9", lineHeight: 22 },
  chevron: { fontSize: 20, color: "#FFC107", fontWeight: "700" },
  optionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomColor: "#3a3a3a",
  },
  optionIcon: { fontSize: 20, marginRight: 16 },
  optionLabel: { flex: 1, fontSize: 16, color: "#ffffff", fontWeight: "500" },
});
