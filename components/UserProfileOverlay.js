import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { getUserProfileWithReviews } from "../services/reviewService";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

const UserProfileOverlay = ({ visible, onClose, user }) => {
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState(null);

  useEffect(() => {
    if (visible && user?.id) {
      loadUserData();
    }
  }, [visible, user?.id]);

  const loadUserData = async () => {
    setLoading(true);
    try {
      const { data, error } = await getUserProfileWithReviews(user.id);
      if (error) {
        console.error("Error loading user profile:", error);
      }
      if (data) {
        setProfileData(data);
      }
    } catch (error) {
      console.error("Error loading user data:", error);
    } finally {
      setLoading(false);
    }
  };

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

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header with close */}
          <View style={styles.header}>
            <View style={styles.handle} />
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#FFC107" />
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Banner & Avatar */}
              <View style={styles.bannerSection}>
                <Image
                  source={
                    profileData?.profile?.banner_url
                      ? { uri: profileData.profile.banner_url }
                      : {
                          uri: "https://i.pinimg.com/originals/f5/36/01/f53601133f236d1cb167ac19f05a3d60.gif",
                        }
                  }
                  style={styles.banner}
                />
                <View style={styles.avatarWrapper}>
                  <Image
                    source={
                      profileData?.profile?.avatar_url
                        ? { uri: profileData.profile.avatar_url }
                        : require("../assets/john.png")
                    }
                    style={styles.avatar}
                  />
                </View>
              </View>

              {/* Name & Stats */}
              <View style={styles.profileInfo}>
                <Text style={styles.name}>
                  {profileData?.profile?.full_name || "User"}
                </Text>
                <View style={styles.statsRow}>
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>
                      {profileData?.profile?.time_credits || 0}
                    </Text>
                    <Text style={styles.statLabel}>U-Points</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <Text style={styles.statValue}>
                        {profileData?.profile?.rating?.toFixed(1) || "0.0"}
                      </Text>
                      <Text style={{ color: "#FFC107", marginLeft: 4 }}>★</Text>
                    </View>
                    <Text style={styles.statLabel}>
                      {profileData?.profile?.total_ratings || 0} reviews
                    </Text>
                  </View>
                </View>
              </View>

              {/* Bio */}
              {profileData?.profile?.bio && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>About</Text>
                  <View style={styles.card}>
                    <Text style={styles.bioText}>
                      {profileData.profile.bio}
                    </Text>
                  </View>
                </View>
              )}

              {/* Skills */}
              {profileData?.skills?.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Skills</Text>
                  <View style={styles.skillsContainer}>
                    {profileData.skills.map((us) => (
                      <View key={us.id} style={styles.skillBadge}>
                        <Text style={styles.skillText}>{us.skills?.name}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Featured Works */}
              {profileData?.featuredWorks?.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Featured Works</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {profileData.featuredWorks.map((work) => (
                      <View key={work.id} style={styles.workCard}>
                        <Image
                          source={{ uri: work.image_url }}
                          style={styles.workImage}
                        />
                      </View>
                    ))}
                  </ScrollView>
                </View>
              )}

              {/* Reviews */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  Reviews ({profileData?.reviews?.length || 0})
                </Text>
                {profileData?.reviews?.length > 0 ? (
                  profileData.reviews.map((review) => (
                    <View key={review.id} style={styles.reviewCard}>
                      <View style={styles.reviewHeader}>
                        <Image
                          source={
                            review.rater?.avatar_url
                              ? { uri: review.rater.avatar_url }
                              : require("../assets/john.png")
                          }
                          style={styles.reviewerAvatar}
                        />
                        <View style={styles.reviewerInfo}>
                          <Text style={styles.reviewerName}>
                            {review.rater?.full_name || "Anonymous"}
                          </Text>
                          <View style={{ flexDirection: "row" }}>
                            {renderStars(review.rating)}
                          </View>
                        </View>
                        <Text style={styles.reviewDate}>
                          {new Date(review.created_at).toLocaleDateString()}
                        </Text>
                      </View>
                      <Text style={styles.reviewText}>
                        {review.review || "No comment provided."}
                      </Text>
                      <Text style={styles.reviewService}>
                        Service: {review.transactions?.title || "N/A"}
                      </Text>
                    </View>
                  ))
                ) : (
                  <View style={styles.emptyReviews}>
                    <Text style={styles.emptyIcon}>📝</Text>
                    <Text style={styles.emptyText}>No reviews yet</Text>
                  </View>
                )}
              </View>

              <View style={{ height: 40 }} />
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = {
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  container: {
    backgroundColor: "#19191D",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: SCREEN_HEIGHT * 0.9,
    minHeight: SCREEN_HEIGHT * 0.7,
  },
  header: {
    alignItems: "center",
    paddingTop: 12,
    paddingBottom: 8,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: "#3a3a3a",
    borderRadius: 2,
  },
  closeButton: {
    zIndex: 1,
    position: "absolute",
    right: 10,
    top: 25,
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  closeText: {
    fontSize: 20,
    color: "#A9A9A9",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 300,
  },
  bannerSection: {
    height: 140,
    marginBottom: 30,
  },
  banner: {
    width: "100%",
    height: "100%",
    // borderBottomLeftRadius: 24,
    // borderBottomRightRadius: 24,
    borderRadius: 24,
  },
  avatarWrapper: {
    position: "absolute",
    bottom: -45,
    alignSelf: "center",
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 4,
    borderColor: "#FFC107",
  },
  profileInfo: {
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  name: {
    fontSize: 22,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 16,
    marginTop: 25,
  },
  statsRow: {
    flexDirection: "row",
    backgroundColor: "#2A2A2E",
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    gap: 10,
  },
  statItem: {
    alignItems: "center",
    paddingHorizontal: 16,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFC107",
  },
  statLabel: {
    fontSize: 11,
    color: "#A9A9A9",
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: "#FFC107",
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 12,
  },
  card: {
    backgroundColor: "#2A2A2E",
    borderRadius: 14,
    padding: 16,
  },
  bioText: {
    fontSize: 14,
    color: "#ffffff",
    lineHeight: 20,
  },
  skillsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  skillBadge: {
    backgroundColor: "#2C2C2E",
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#FFC107",
  },
  skillText: {
    fontSize: 13,
    color: "#ffffff",
    fontWeight: "600",
  },
  workCard: {
    width: 140,
    height: 120,
    borderRadius: 12,
    overflow: "hidden",
    marginRight: 12,
  },
  workImage: {
    width: "100%",
    height: "100%",
  },
  reviewCard: {
    backgroundColor: "#2A2A2E",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  reviewerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  reviewerInfo: {
    flex: 1,
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 2,
  },
  reviewDate: {
    fontSize: 11,
    color: "#666",
  },
  reviewText: {
    fontSize: 13,
    color: "#ffffff",
    lineHeight: 18,
    marginBottom: 8,
  },
  reviewService: {
    fontSize: 11,
    color: "#A9A9A9",
    fontStyle: "italic",
  },
  emptyReviews: {
    alignItems: "center",
    paddingVertical: 32,
    backgroundColor: "#2A2A2E",
    borderRadius: 14,
  },
  emptyIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  emptyText: {
    color: "#A9A9A9",
    fontSize: 14,
  },
};

export default UserProfileOverlay;
