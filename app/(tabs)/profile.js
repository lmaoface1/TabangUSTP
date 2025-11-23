import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import profileStyles from "../../styles/profileStyles";
import { useRouter } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../lib/supabase";
import { getUserProfile, getUserSkills } from "../../services/profileService";
import { getFeaturedWorks } from "../../services/featuredWorksService";
import { getUserReviews } from "../../services/reviewService";
import { testCreditUpdate } from "../../services/profileService";

const Profile = () => {
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [profile, setProfile] = useState(null);
  const [userSkills, setUserSkills] = useState([]);
  const [featuredWorks, setFeaturedWorks] = useState([]);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    if (user?.id) {
      loadProfileData();

      const channel = supabase
        .channel(`public:profiles:${user.id}`)
        .on("postgres_changes", { event: "*", schema: "public" }, () => {
          if (user?.id) loadProfileData();
        })
        .subscribe();

      return () => supabase.removeChannel(channel);
    } else {
      // If no user, reset state
      setProfile(null);
      setUserSkills([]);
      setFeaturedWorks([]);
      setReviews([]);
      setLoading(false);
    }
  }, [user]);

  const loadProfileData = async () => {
    // Extra safety check
    if (!user?.id) {
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      const [profileRes, skillsRes, worksRes, reviewsRes] = await Promise.all([
        getUserProfile(),
        getUserSkills(),
        getFeaturedWorks(),
        getUserReviews(user.id),
      ]);

      if (profileRes.data) setProfile(profileRes.data);
      if (skillsRes.data) setUserSkills(skillsRes.data);
      if (worksRes.data) setFeaturedWorks(worksRes.data);
      if (reviewsRes.data) setReviews(reviewsRes.data);
    } catch (error) {
      console.error("Error loading profile:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    if (user?.id) {
      setRefreshing(true);
      loadProfileData();
    }
  };

  const goToSettings = () => router.push("/settings");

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

  // Show loading only on initial load
  if (loading && !profile) {
    return (
      <SafeAreaView style={profileStyles.container}>
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" color="#FFC107" />
        </View>
      </SafeAreaView>
    );
  }

  // If no user logged in, show a message
  if (!user) {
    return (
      <SafeAreaView style={profileStyles.container}>
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <Text style={{ color: "#fff", fontSize: 16 }}>
            Please log in to view your profile
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={profileStyles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#FFC107"
          />
        }
      >
        {/* Header */}
        <View style={profileStyles.header}>
          <Text style={profileStyles.headerTitle}>Profile</Text>
          <TouchableOpacity
            style={profileStyles.settingsButton}
            onPress={goToSettings}
          >
            <Image
              source={require("../../assets/settingicon.png")}
              style={profileStyles.settingsIcon}
            />
          </TouchableOpacity>
        </View>
        {/* Profile Banner */}
        <View style={profileStyles.profileBanner}>
          <Image
            source={
              profile?.banner_url
                ? { uri: profile.banner_url }
                : {
                    uri: "https://i.pinimg.com/originals/f5/36/01/f53601133f236d1cb167ac19f05a3d60.gif",
                  }
            }
            style={profileStyles.bannerImage}
            resizeMode="cover"
          />
          <View style={profileStyles.avatarWrapper}>
            <Image
              source={
                profile?.avatar_url
                  ? { uri: profile.avatar_url }
                  : require("../../assets/john.png")
              }
              style={profileStyles.avatar}
              resizeMode="cover"
            />
          </View>
        </View>
        {/* Name and Stats */}
        <View style={profileStyles.nameContainer}>
          <Text style={profileStyles.nameText}>
            {profile?.full_name || profile?.first_name || "User Name"}
          </Text>
          <View style={profileStyles.statsRow}>
            <View style={profileStyles.statItem}>
              <Text style={profileStyles.statValue}>
                {profile?.time_credits || 0}
              </Text>
              <Text style={profileStyles.statLabel}>U-Points</Text>
            </View>
            <View style={profileStyles.statDivider} />
            <View style={profileStyles.statItem}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={profileStyles.statValue}>
                  {profile?.rating?.toFixed(1) || "0.0"}
                </Text>
                <Text style={{ color: "#FFC107", marginLeft: 4 }}>★</Text>
              </View>
              <Text style={profileStyles.statLabel}>
                {profile?.total_ratings || 0} reviews
              </Text>
            </View>
          </View>
        </View>
        {/* About Me */}
        <View style={profileStyles.section}>
          <Text style={profileStyles.sectionTitle}>About Me</Text>
          <View style={profileStyles.aboutCard}>
            <Text style={profileStyles.aboutText}>
              {profile?.bio || "No bio added yet."}
            </Text>
          </View>
        </View>
        {/* Skills */}
        <View style={profileStyles.section}>
          <Text style={profileStyles.sectionTitle}>Skills</Text>
          <View style={profileStyles.skillsContainer}>
            {userSkills.length > 0 ? (
              userSkills.map((us) => (
                <View key={us.id} style={profileStyles.skillBadge}>
                  <Text style={profileStyles.skillText}>{us.skills.name}</Text>
                </View>
              ))
            ) : (
              <Text style={profileStyles.emptyText}>No skills added yet</Text>
            )}
          </View>
        </View>
        {/* Featured Works */}
        <View style={profileStyles.section}>
          <Text style={profileStyles.sectionTitle}>Featured Works</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={profileStyles.worksScrollContainer}
          >
            {featuredWorks.length > 0 ? (
              featuredWorks.map((work) => (
                <View key={work.id} style={profileStyles.workCard}>
                  <Image
                    source={{ uri: work.image_url }}
                    style={profileStyles.workImage}
                    resizeMode="cover"
                  />
                </View>
              ))
            ) : (
              <Text style={profileStyles.emptyText}>No featured works yet</Text>
            )}
          </ScrollView>
        </View>

        {/* Reviews Section */}
        <View style={profileStyles.section}>
          <Text style={profileStyles.sectionTitle}>
            Reviews ({reviews.length})
          </Text>
          {reviews.length > 0 ? (
            reviews.map((review) => (
              <View key={review.id} style={profileStyles.reviewCard}>
                <View style={profileStyles.reviewHeader}>
                  <Image
                    source={
                      review.rater?.avatar_url
                        ? { uri: review.rater.avatar_url }
                        : require("../../assets/john.png")
                    }
                    style={profileStyles.reviewerAvatar}
                  />
                  <View style={profileStyles.reviewerInfo}>
                    <Text style={profileStyles.reviewerName}>
                      {review.rater?.full_name || "Anonymous"}
                    </Text>
                    <View style={{ flexDirection: "row" }}>
                      {renderStars(review.rating)}
                    </View>
                  </View>
                  <Text style={profileStyles.reviewDate}>
                    {new Date(review.created_at).toLocaleDateString()}
                  </Text>
                </View>
                <Text style={profileStyles.reviewText}>
                  {review.review || "No comment provided."}
                </Text>
                <Text style={profileStyles.reviewService}>
                  Service: {review.transactions?.title || "N/A"}
                </Text>
              </View>
            ))
          ) : (
            <View style={profileStyles.emptyReviews}>
              <Text style={profileStyles.emptyIcon}>📝</Text>
              <Text style={profileStyles.emptyText}>No reviews yet</Text>
              <Text style={profileStyles.emptySubtext}>
                Complete services to receive reviews!
              </Text>
            </View>
          )}
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default Profile;
