import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../lib/supabase";
import { createTransaction } from "../../services/transactionService";
import { deleteRequest } from "../../services/requestService";
import { deleteOffer } from "../../services/offerService";
import Messages from "../../components/messages";
import UserProfileOverlay from "../../components/UserProfileOverlay";

const ServiceDetailScreen = () => {
  const initialItem = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();

  const [item, setItem] = useState(initialItem);
  const [showMessages, setShowMessages] = useState(false);
  const [profileOverlayVisible, setProfileOverlayVisible] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!item.id) return;

    const table = item.type === "request" ? "requests" : "offers";
    const channel = supabase
      .channel(`public:${table}:${item.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: table,
          filter: `id=eq.${item.id}`,
        },
        (payload) => {
          if (payload.eventType === "UPDATE") {
            const updatedItem = payload.new;
            setItem((prev) => ({ ...prev, ...updatedItem }));
          } else if (payload.eventType === "DELETE") {
            Alert.alert("Post Removed", "This post is no longer available.", [
              { text: "OK", onPress: () => router.back() },
            ]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [item.id, item.type]);

  const isMyPost = item.profileData_id === user?.id;

  const handleDelete = () => {
    const postType = item.type === "request" ? "request" : "offer";

    Alert.alert(
      "Delete Post",
      `Are you sure you want to delete this ${postType}?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              setDeleting(true);

              let result;
              if (item.type === "request") {
                result = await deleteRequest(item.id, user.id);
              } else {
                result = await deleteOffer(item.id, user.id);
              }

              if (result.success) {
                Alert.alert(
                  "Success",
                  `${
                    postType.charAt(0).toUpperCase() + postType.slice(1)
                  } deleted successfully`,
                  [
                    {
                      text: "OK",
                      onPress: () => router.back(),
                    },
                  ]
                );
              } else {
                Alert.alert("Error", result.error || "Failed to delete");
                setDeleting(false);
              }
            } catch (error) {
              console.error("Error deleting:", error);
              Alert.alert("Error", "An error occurred while deleting");
              setDeleting(false);
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  const handleInitiateTransaction = async () => {
    if (isMyPost) {
      Alert.alert("Oops!", "You cannot start a transaction on your own post.");
      return;
    }

    const isRequest = item.type === "request";

    const transactionData = {
      request_id: isRequest ? item.id : null,
      offer_id: !isRequest ? item.id : null,
      requester_id: isRequest ? item.profileData_id : user?.id,
      provider_id: isRequest ? user?.id : item.profileData_id,
      title: item.title,
      description: item.description,
      time_duration: item.time_needed || item.time_available || "1 hour",
      credits: item.credits,
    };

    const { error } = await createTransaction(transactionData);

    if (error) {
      Alert.alert("Error", "Failed to initiate transaction. Please try again.");
      return;
    }

    Alert.alert(
      "Success!",
      `Transaction initiated! You can now message ${item.name} to discuss details.`,
      [
        {
          text: "Message Now",
          onPress: () => setShowMessages(true),
        },
        {
          text: "View Transactions",
          onPress: () => router.push("/(tabs)/transact"),
        },
        { text: "OK" },
      ]
    );
  };

  const handleMessage = () => {
    if (isMyPost) {
      Alert.alert("Oops!", "You cannot message yourself.");
      return;
    }
    setShowMessages(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          headerTitle:
            item.type === "request" ? "Request Details" : "Offer Details",
          headerTintColor: "#FFFFFF",
          headerStyle: { backgroundColor: "#19191D" },
          headerRight: () =>
            isMyPost ? (
              <TouchableOpacity
                onPress={handleDelete}
                disabled={deleting}
                style={styles.headerDeleteButton}
              >
                {deleting ? (
                  <ActivityIndicator size="small" color="#ef4444" />
                ) : (
                  <Image
                    source={require("../../assets/mainIcons/trash.png")}
                    style={styles.headerDeleteIcon}
                  />
                )}
              </TouchableOpacity>
            ) : null,
        }}
      />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.mainContent}>
          <View style={styles.header}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{item.category}</Text>
            </View>
            <Text style={styles.title}>{item.title}</Text>
          </View>

          <TouchableOpacity
            style={styles.userInfo}
            onPress={() => setProfileOverlayVisible(true)}
          >
            <Image source={{ uri: item.avatar }} style={styles.avatar} />
            <View style={styles.userInfoText}>
              <Text style={styles.userName}>{item.name}</Text>
              <View style={styles.ratingContainer}>
                <Text style={styles.ratingStar}>★</Text>
                <Text style={styles.ratingText}>
                  {parseFloat(item.rating).toFixed(1)}
                </Text>
              </View>
            </View>
            <Text style={styles.profileArrow}>›</Text>
          </TouchableOpacity>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{item.description}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Time Credits Required</Text>
            <View style={styles.creditsContainer}>
              <Text style={styles.creditsIcon}>🪙</Text>
              <Text style={styles.credits}>{item.credits} U-Points</Text>
            </View>
          </View>
        </View>
        <View style={{ height: 130 }} />
      </ScrollView>

      {!isMyPost && (
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.messageButton}
            onPress={handleMessage}
          >
            <Text style={styles.buttonIcon}>💬</Text>
            <Text style={styles.messageButtonText}> Message</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.acceptButton}
            onPress={handleInitiateTransaction}
          >
            <Text style={styles.buttonIcon}>🤝</Text>
            <Text style={[styles.buttonText, { color: "#FFC107" }]}>
              {" "}
              Initiate
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {showMessages && (
        <Messages
          visible={showMessages}
          onClose={() => setShowMessages(false)}
          user={{
            id: item.profileData_id,
            name: item.name,
            avatar_url: item.avatar,
          }}
        />
      )}

      <UserProfileOverlay
        visible={profileOverlayVisible}
        onClose={() => setProfileOverlayVisible(false)}
        user={{
          id: item.profileData_id,
          name: item.name,
          avatar: item.avatar,
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#19191D" },
  mainContent: {
    paddingHorizontal: 20,
  },
  header: {
    paddingVertical: 24,
    backgroundColor: "#2A2A2E",
    marginHorizontal: -20,
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  categoryBadge: {
    backgroundColor: "#FFC107",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  categoryText: { color: "#19191D", fontSize: 12, fontWeight: "bold" },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#FFF",
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#2A2A2E",
    borderRadius: 12,
    marginBottom: 24,
  },
  avatar: { width: 48, height: 48, borderRadius: 24, marginRight: 12 },
  userInfoText: { flex: 1 },
  userName: { fontSize: 17, fontWeight: "bold", color: "#FFF" },
  ratingContainer: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  ratingStar: { color: "#FFC107", fontSize: 16 },
  ratingText: { color: "#FFF", marginLeft: 5, fontWeight: "600" },
  profileArrow: { color: "#A9A9A9", fontSize: 24 },
  card: {
    backgroundColor: "#2A2A2E",
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    color: "#A9A9A9",
    marginBottom: 12,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  description: { fontSize: 16, color: "#FFF", lineHeight: 24 },
  creditsContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  creditsIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  credits: { fontSize: 22, fontWeight: "bold", color: "#FFC107" },
  footer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 34,
    borderTopWidth: 1,
    borderColor: "#2A2A2E",
    backgroundColor: "#19191D",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  messageButton: {
    flex: 1,
    backgroundColor: "transparent",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    flexDirection: "row",
    borderWidth: 1.5,
    borderColor: "#3A3A3E",
  },
  acceptButton: {
    flex: 1,
    backgroundColor: "transparent",
    paddingVertical: 16,
    borderRadius: 12,
    marginLeft: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#FFC107",
  },
  buttonIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  buttonText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 16,
  },
  messageButtonText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 16,
  },
  headerDeleteButton: {
    marginRight: 5,
    padding: 8,
  },
  headerDeleteIcon: {
    height: 22,
    width: 22,
    tintColor: "#FFC107",
  },
});

export default ServiceDetailScreen;
