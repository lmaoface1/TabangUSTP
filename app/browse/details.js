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
  StatusBar,
  Dimensions,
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

const { width } = Dimensions.get("window");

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
            setItem((prev) => ({ ...prev, ...payload.new }));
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
        { text: "Cancel", style: "cancel" },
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
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  const handleInitiateTransaction = async () => {
    if (isMyPost)
      return Alert.alert(
        "Oops!",
        "You cannot start a transaction on your own post."
      );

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
    if (error) return Alert.alert("Error", "Failed to initiate transaction.");

    Alert.alert(
      "Success!",
      `Transaction initiated! Message ${item.name} to discuss details.`,
      [
        { text: "Message Now", onPress: () => setShowMessages(true) },
        {
          text: "View Transactions",
          onPress: () => router.push("/(tabs)/transact"),
        },
        { text: "OK" },
      ]
    );
  };

  const handleMessage = () => {
    if (isMyPost) return Alert.alert("Oops!", "You cannot message yourself.");
    setShowMessages(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#19191D" />

      <Stack.Screen
        options={{
          headerTitle:
            item.type === "request" ? "Request Details" : "Offer Details",
          headerTransparent: false,
          headerStyle: { backgroundColor: "#19191D" },
          headerTintColor: "#FFF",
          headerShadowVisible: false,
          headerRight: () =>
            isMyPost ? (
              <TouchableOpacity
                onPress={handleDelete}
                disabled={deleting}
                style={styles.headerButton}
              >
                {deleting ? (
                  <ActivityIndicator size="small" color="#FF4444" />
                ) : (
                  <Image
                    source={require("../../assets/mainIcons/trash.png")}
                    style={styles.trashIcon}
                  />
                )}
              </TouchableOpacity>
            ) : null,
        }}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Category Pill */}
        <View style={styles.badgeContainer}>
          <View
            style={[
              styles.badge,
              item.type === "request" ? styles.badgeRequest : styles.badgeOffer,
            ]}
          >
            <Text style={styles.badgeText}>{item.category}</Text>
          </View>
          <View
            style={[
              styles.typeBadge,
              item.type === "request" ? styles.typeRequest : styles.typeOffer,
            ]}
          >
            <Text
              style={[
                styles.typeText,
                item.type === "request" ? styles.textRequest : styles.textOffer,
              ]}
            >
              {item.type === "request" ? "REQUESTING" : "OFFERING"}
            </Text>
          </View>
        </View>

        {/* Main Title */}
        <Text style={styles.title}>{item.title}</Text>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Cost</Text>
            <View style={styles.statValueRow}>
              <Text style={styles.coinIcon}>🪙</Text>
              <Text style={styles.statValue}>{item.credits}</Text>
            </View>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Rating</Text>
            <View style={styles.statValueRow}>
              <Text style={styles.starIcon}>★</Text>
              <Text style={styles.statValue}>
                {parseFloat(item.rating || 0).toFixed(1)}
              </Text>
            </View>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Duration</Text>
            <Text style={styles.statValueSimple}>
              {item.time_needed || item.time_available || "Flexible"}
            </Text>
          </View>
        </View>

        {/* Provider Profile Row */}
        <Text style={styles.sectionHeader}>Posted by</Text>
        <TouchableOpacity
          style={styles.providerCard}
          onPress={() => setProfileOverlayVisible(true)}
          activeOpacity={0.7}
        >
          <Image source={{ uri: item.avatar }} style={styles.providerAvatar} />
          <View style={styles.providerInfo}>
            <Text style={styles.providerName}>{item.name}</Text>
            <Text style={styles.providerSubtext}>Tap to view profile</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        {/* Description Section */}
        <Text style={styles.sectionHeader}>Description</Text>
        <Text style={styles.descriptionText}>{item.description}</Text>

        {/* Bottom Padding for scroll */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Action Footer */}
      {!isMyPost && (
        <View style={styles.footerContainer}>
          <View style={styles.footerBlurBackground} />
          <View style={styles.footerContent}>
            <TouchableOpacity
              style={styles.btnSecondary}
              onPress={handleMessage}
            >
              <Text style={styles.btnSecondaryText}>Chat</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.btnPrimary}
              onPress={handleInitiateTransaction}
            >
              <Text style={styles.btnPrimaryText}>
                {item.type === "request" ? "Accept Request" : "Get Offer"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Overlays */}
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
        user={{ id: item.profileData_id, name: item.name, avatar: item.avatar }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#19191D",
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 10,
  },
  headerButton: {
    padding: 8,
    backgroundColor: "rgba(255, 68, 68, 0.1)",
    borderRadius: 8,
  },

  badgeContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 8,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  badgeRequest: { backgroundColor: "rgba(255, 193, 7, 0.2)" },
  badgeOffer: { backgroundColor: "rgba(33, 150, 243, 0.2)" },
  badgeText: {
    color: "#FFC107",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  typeRequest: { borderColor: "#FFC107" },
  typeOffer: { borderColor: "#2196F3" },
  typeText: { fontSize: 10, fontWeight: "800", letterSpacing: 0.5 },
  textRequest: { color: "#FFC107" },
  textOffer: { color: "#2196F3" },

  title: {
    fontSize: 34,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 24,
    lineHeight: 40,
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: "700",
    color: "#8E8E93",
    marginBottom: 12,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  descriptionText: {
    fontSize: 16,
    color: "#E0E0E0",
    lineHeight: 26,
    fontWeight: "400",
  },

  statsGrid: {
    flexDirection: "row",
    backgroundColor: "#252529",
    borderRadius: 16,
    padding: 20,
    marginBottom: 32,
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 5,
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: "#8E8E93",
    marginBottom: 6,
    fontWeight: "600",
  },
  statValueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  statValueSimple: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  coinIcon: { fontSize: 16 },
  starIcon: { color: "#FFC107", fontSize: 16 },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: "#3A3A3E",
  },

  providerCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#252529",
    padding: 16,
    borderRadius: 16,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: "#333",
  },
  providerAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 16,
    borderWidth: 2,
    borderColor: "#3A3A3E",
  },
  providerInfo: {
    flex: 1,
  },
  providerName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 2,
  },
  providerSubtext: {
    fontSize: 13,
    color: "#FFC107",
    fontWeight: "500",
  },
  chevron: {
    fontSize: 24,
    color: "#555",
    marginRight: 8,
  },

  footerContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 34,
  },
  footerBlurBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#19191D",
    opacity: 0.95,
    borderTopWidth: 1,
    borderTopColor: "#333",
  },
  footerContent: {
    flexDirection: "row",
    gap: 12,
  },
  btnSecondary: {
    flex: 1,
    backgroundColor: "#333",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  btnSecondaryText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 16,
  },
  btnPrimary: {
    flex: 2,
    backgroundColor: "#FFC107",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#FFC107",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  btnPrimaryText: {
    color: "#19191D",
    fontWeight: "800",
    fontSize: 16,
  },
  trashIcon: {
    width: 20,
    height: 20,
    tintColor: "#FFC107",
  },
});

export default ServiceDetailScreen;
