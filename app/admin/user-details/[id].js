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
import adminStyles from "../../../styles/adminStyles";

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
    if (data) setUserDetails(data);
    setLoading(false);
  };

  if (loading) {
    return (
      <SafeAreaView style={adminStyles.container}>
        <View style={adminStyles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFC107" />
        </View>
      </SafeAreaView>
    );
  }

  if (!userDetails) {
    return (
      <SafeAreaView style={adminStyles.container}>
        <View style={adminStyles.emptyState}>
          <Text style={adminStyles.emptyText}>User not found</Text>
          <TouchableOpacity
            style={[
              adminStyles.modalButton,
              adminStyles.modalConfirmButton,
              { width: 150, marginTop: 20 },
            ]}
            onPress={() => router.back()}
          >
            <Text style={adminStyles.modalButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const profile = userDetails.profile;
  const transactions = userDetails.transactions || [];
  const requests = userDetails.requests || [];
  const offers = userDetails.offers || [];

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <Text
        key={i}
        style={{ color: i < rating ? "#FFC107" : "#3a3a3a", fontSize: 14 }}
      >
        ★
      </Text>
    ));
  };

  return (
    <SafeAreaView style={adminStyles.container}>
      {/* Header */}
      <View style={adminStyles.headerWrapper}>
        <View style={adminStyles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={adminStyles.backButton}
          >
            <Text style={adminStyles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={adminStyles.headerTitle}>User Details</Text>
          <View style={{ width: 40 }} />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View
          style={[
            adminStyles.card,
            { marginHorizontal: 20, alignItems: "center", paddingVertical: 24 },
          ]}
        >
          <Image
            source={
              profile.avatar_url
                ? { uri: profile.avatar_url }
                : require("../../../assets/avatar.jpg")
            }
            style={{
              width: 100,
              height: 100,
              borderRadius: 50,
              marginBottom: 16,
            }}
          />
          <Text style={[adminStyles.userName, { fontSize: 20 }]}>
            {profile.full_name || "No Name"}
          </Text>
          <Text style={adminStyles.userEmail}>{profile.email}</Text>
          {profile.school_id && (
            <Text style={adminStyles.userSchoolId}>
              ID: {profile.school_id}
            </Text>
          )}

          <View
            style={[
              adminStyles.roleBadge,
              {
                backgroundColor:
                  profile.role === "admin"
                    ? "#FFC107"
                    : profile.role === "banned"
                    ? "#ef4444"
                    : "#10B981",
                marginTop: 12,
              },
            ]}
          >
            <Text style={adminStyles.roleBadgeText}>
              {profile.role?.toUpperCase() || "USER"}
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={[adminStyles.statsGrid, { paddingHorizontal: 20 }]}>
          <View style={[adminStyles.statCard, { width: "48%" }]}>
            <Text style={adminStyles.statValue}>
              {profile.time_credits || 0}
            </Text>
            <Text style={adminStyles.statLabel}>Credits</Text>
          </View>
          <View style={[adminStyles.statCard, { width: "48%" }]}>
            <Text style={adminStyles.statValue}>
              {profile.rating?.toFixed(1) || "0.0"}
            </Text>
            <Text style={adminStyles.statLabel}>Rating</Text>
          </View>
          <View style={[adminStyles.statCard, { width: "48%" }]}>
            <Text style={adminStyles.statValue}>
              {profile.total_ratings || 0}
            </Text>
            <Text style={adminStyles.statLabel}>Reviews</Text>
          </View>
          <View style={[adminStyles.statCard, { width: "48%" }]}>
            <Text style={adminStyles.statValue}>{transactions.length}</Text>
            <Text style={adminStyles.statLabel}>Transactions</Text>
          </View>
        </View>

        {/* Bio */}
        {profile.bio && (
          <View style={adminStyles.section}>
            <Text style={adminStyles.sectionTitle}>Bio</Text>
            <View style={adminStyles.card}>
              <Text style={adminStyles.cardSubtitle}>{profile.bio}</Text>
            </View>
          </View>
        )}

        {/* Skills */}
        {profile.skills && profile.skills.length > 0 && (
          <View style={adminStyles.section}>
            <Text style={adminStyles.sectionTitle}>Skills</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {profile.skills.map((skill, index) => (
                <View
                  key={index}
                  style={[
                    adminStyles.roleBadge,
                    { backgroundColor: "#FFC107" },
                  ]}
                >
                  <Text style={adminStyles.roleBadgeText}>{skill}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Transactions */}
        <View style={adminStyles.section}>
          <Text style={adminStyles.sectionTitle}>
            Recent Transactions ({transactions.length})
          </Text>
          {transactions.slice(0, 5).map((tx) => (
            <View key={tx.id} style={adminStyles.activityCard}>
              <Text style={adminStyles.activityTitle}>{tx.title}</Text>
              <View style={adminStyles.activityFooter}>
                <Text style={adminStyles.activityCredits}>
                  {tx.credits} U-Points
                </Text>
                <View
                  style={[
                    adminStyles.statusBadge,
                    {
                      backgroundColor:
                        tx.status === "completed" ? "#10B981" : "#FFC107",
                    },
                  ]}
                >
                  <Text style={adminStyles.statusText}>{tx.status}</Text>
                </View>
              </View>
              <Text style={adminStyles.activityDate}>
                {new Date(tx.created_at).toLocaleDateString()}
              </Text>
            </View>
          ))}
        </View>

        {/* Requests */}
        <View style={adminStyles.section}>
          <Text style={adminStyles.sectionTitle}>
            Requests ({requests.length})
          </Text>
          {requests.slice(0, 3).map((req) => (
            <View key={req.id} style={adminStyles.card}>
              <Text style={adminStyles.cardTitle}>{req.title}</Text>
              <Text style={adminStyles.cardSubtitle}>📋 {req.category}</Text>
              <Text style={adminStyles.activityCredits}>
                {req.credits} U-Points
              </Text>
            </View>
          ))}
        </View>

        {/* Offers */}
        <View style={adminStyles.section}>
          <Text style={adminStyles.sectionTitle}>Offers ({offers.length})</Text>
          {offers.slice(0, 3).map((offer) => (
            <View key={offer.id} style={adminStyles.card}>
              <Text style={adminStyles.cardTitle}>
                {offer.skill_title || "Untitled"}
              </Text>
              <Text style={adminStyles.cardSubtitle}>💡 {offer.category}</Text>
              <Text style={adminStyles.activityCredits}>
                {offer.credits} U-Points
              </Text>
            </View>
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default UserDetailsScreen;
