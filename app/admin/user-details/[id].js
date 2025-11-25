import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { getUserDetails } from "../../../services/adminService";

const UserDetailsScreen = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [loading, setLoading] = useState(true);
  const [userDetails, setUserDetails] = useState(null);

  useEffect(() => {
    loadUserDetails();
  }, [id]);

  const loadUserDetails = async () => {
    const { data } = await getUserDetails(id);
    if (data) {
      setUserDetails(data);
    }
    setLoading(false);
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

  if (!userDetails) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>User not found</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const profile = userDetails.profile;
  const transactions = userDetails.transactions || [];
  const requests = userDetails.requests || [];
  const offers = userDetails.offers || [];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>User Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <Image
            source={
              profile.avatar_url
                ? { uri: profile.avatar_url }
                : require("../../../assets/john.png")
            }
            style={styles.avatar}
          />
          <Text style={styles.userName}>{profile.full_name || "No Name"}</Text>
          <Text style={styles.userEmail}>{profile.email}</Text>
          {profile.school_id && (
            <Text style={styles.schoolId}>ID: {profile.school_id}</Text>
          )}

          <View
            style={[
              styles.roleBadge,
              {
                backgroundColor:
                  profile.role === "admin"
                    ? "#FFC107"
                    : profile.role === "banned"
                    ? "#ef4444"
                    : "#10B981",
              },
            ]}
          >
            <Text style={styles.roleBadgeText}>
              {profile.role?.toUpperCase() || "USER"}
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{profile.time_credits || 0}</Text>
            <Text style={styles.statLabel}>Credits</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {profile.rating?.toFixed(1) || "0.0"}
            </Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{profile.total_ratings || 0}</Text>
            <Text style={styles.statLabel}>Reviews</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{transactions.length}</Text>
            <Text style={styles.statLabel}>Transactions</Text>
          </View>
        </View>

        {/* Bio */}
        {profile.bio && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Bio</Text>
            <View style={styles.bioCard}>
              <Text style={styles.bioText}>{profile.bio}</Text>
            </View>
          </View>
        )}

        {/* Skills */}
        {profile.skills && profile.skills.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Skills</Text>
            <View style={styles.skillsContainer}>
              {profile.skills.map((skill, index) => (
                <View key={index} style={styles.skillChip}>
                  <Text style={styles.skillText}>{skill}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Recent Transactions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Recent Transactions ({transactions.length})
          </Text>
          {transactions.length > 0 ? (
            transactions.slice(0, 5).map((tx) => (
              <View key={tx.id} style={styles.transactionCard}>
                <Text style={styles.transactionTitle}>{tx.title}</Text>
                <View style={styles.transactionMeta}>
                  <Text style={styles.transactionCredits}>
                    {tx.credits} U-Points
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor:
                          tx.status === "completed" ? "#10B981" : "#FFC107",
                      },
                    ]}
                  >
                    <Text style={styles.statusText}>{tx.status}</Text>
                  </View>
                </View>
                <Text style={styles.transactionDate}>
                  {new Date(tx.created_at).toLocaleDateString()}
                </Text>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No transactions yet</Text>
            </View>
          )}
        </View>

        {/* Requests */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Requests ({requests.length})</Text>
          {requests.length > 0 ? (
            requests.slice(0, 3).map((req) => (
              <View key={req.id} style={styles.postCard}>
                <Text style={styles.postTitle}>{req.title}</Text>
                <Text style={styles.postCategory}>📋 {req.category}</Text>
                <Text style={styles.postCredits}>{req.credits} U-Points</Text>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No requests</Text>
            </View>
          )}
        </View>

        {/* Offers */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Offers ({offers.length})</Text>
          {offers.length > 0 ? (
            offers.slice(0, 3).map((offer) => (
              <View key={offer.id} style={styles.postCard}>
                <Text style={styles.postTitle}>
                  {offer.service_title || "Untitled"}
                </Text>
                <Text style={styles.postCategory}>💡 {offer.category}</Text>
                <Text style={styles.postCredits}>{offer.credits} U-Points</Text>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No offers</Text>
            </View>
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = {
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
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  backIcon: {
    fontSize: 24,
    color: "#FFC107",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#ffffff",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 18,
    color: "#A9A9A9",
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: "#FFC107",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#19191D",
  },
  profileCard: {
    alignItems: "center",
    paddingVertical: 24,
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: "#2A2A2E",
    borderRadius: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
  },
  userName: {
    fontSize: 24,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: "#A9A9A9",
    marginBottom: 4,
  },
  schoolId: {
    fontSize: 12,
    color: "#666",
    marginBottom: 12,
  },
  roleBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  roleBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#19191D",
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#2A2A2E",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFC107",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: "#A9A9A9",
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 12,
  },
  bioCard: {
    backgroundColor: "#2A2A2E",
    borderRadius: 12,
    padding: 16,
  },
  bioText: {
    fontSize: 14,
    color: "#A9A9A9",
    lineHeight: 20,
  },
  skillsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  skillChip: {
    backgroundColor: "#2A2A2E",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#FFC107",
  },
  skillText: {
    fontSize: 12,
    color: "#FFC107",
    fontWeight: "600",
  },
  transactionCard: {
    backgroundColor: "#2A2A2E",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  transactionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 8,
  },
  transactionMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  transactionCredits: {
    fontSize: 13,
    color: "#FFC107",
    fontWeight: "600",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#19191D",
    textTransform: "uppercase",
  },
  transactionDate: {
    fontSize: 11,
    color: "#666",
  },
  postCard: {
    backgroundColor: "#2A2A2E",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  postTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 6,
  },
  postCategory: {
    fontSize: 12,
    color: "#A9A9A9",
    marginBottom: 4,
  },
  postCredits: {
    fontSize: 13,
    color: "#FFC107",
    fontWeight: "600",
  },
  emptyState: {
    backgroundColor: "#2A2A2E",
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 13,
    color: "#666",
  },
};

export default UserDetailsScreen;