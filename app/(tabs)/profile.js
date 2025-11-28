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
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import profileStyles from "../../styles/profileStyles";
import { useRouter } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { supabase } from "../../lib/supabase";
import {
  getUserProfile,
  updateUserProfile,
  getUserSkills,
} from "../../services/profileService";
import { getFeaturedWorks } from "../../services/featuredWorksService";
import { getUserReviews } from "../../services/reviewService";
import {
  uploadAvatar,
  uploadBanner,
  uploadFeaturedWork,
  deleteFeaturedWork,
} from "../../services/storageService";
import { isAdmin } from "../../services/adminService";
import FullScreenImage from "../../components/FullScreenImage";

const Profile = () => {
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [profile, setProfile] = useState(null);
  const [userSkills, setUserSkills] = useState([]);
  const [featuredWorks, setFeaturedWorks] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [isUserAdmin, setIsUserAdmin] = useState(false);
  const [fullScreenImage, setFullScreenImage] = useState({
    visible: false,
    url: null,
    title: "",
  });

  // Open fullscreen image
  const openFullScreenImage = (imageUrl, title = "Image Preview") => {
    if (!imageUrl) return;
    
    setFullScreenImage({
      visible: true,
      url: imageUrl,
      title: title,
    });
  };

  // Close fullscreen image
  const closeFullScreenImage = () => {
    setFullScreenImage({
      visible: false,
      url: null,
      title: "",
    });
  };

  useEffect(() => {
    checkAdminStatus();
  }, []);

  const checkAdminStatus = async () => {
    const adminStatus = await isAdmin();
    setIsUserAdmin(adminStatus);
  };

  useEffect(() => {
    // ✅ FIXED: Only load data if user exists
    if (user?.id) {
      loadProfileData();

      const channel = supabase
        .channel(`public:profiles:${user.id}`)
        .on("postgres_changes", { event: "*", schema: "public" }, () =>
          loadProfileData()
        )
        .subscribe();

      return () => supabase.removeChannel(channel);
    } else {
      // User logged out, clear data
      setProfile(null);
      setUserSkills([]);
      setFeaturedWorks([]);
      setReviews([]);
      setLoading(false);
    }
  }, [user]);

  const loadProfileData = async () => {
    try {
      // ✅ FIXED: Check if user exists before making requests
      if (!user?.id) {
        console.log("⚠️ No user logged in, skipping profile data load");
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const [profileRes, skillsRes, worksRes, reviewsRes] = await Promise.all([
        getUserProfile(),
        getUserSkills(),
        getFeaturedWorks(),
        getUserReviews(user.id), // ✅ Pass user.id explicitly
      ]);

      // ✅ FIXED: Only update state if we got data (user still logged in)
      if (profileRes.data) setProfile(profileRes.data);
      if (skillsRes.data) setUserSkills(skillsRes.data);
      if (worksRes.data) setFeaturedWorks(worksRes.data);
      if (reviewsRes.data) setReviews(reviewsRes.data);
    } catch (error) {
      // ✅ FIXED: Don't show errors during logout
      if (user?.id) {
        console.error("Error loading profile:", error);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    // ✅ FIXED: Only refresh if user is logged in
    if (!user?.id) return;
    setRefreshing(true);
    loadProfileData();
  };

  const goToSettings = () => router.push("/settings");

  const pickAndUploadImage = async (type) => {
    // Request permission
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please grant camera roll permission");
      return;
    }

    // Pick image
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: type === "avatar" ? [1, 1] : type === "banner" ? [16, 9] : [4, 3],
      quality: 0.8,
    });

    if (result.canceled) return;

    setUploadingImage(true);
    const imageUri = result.assets[0].uri;

    try {
      let uploadResult;

      if (type === "avatar") {
        uploadResult = await uploadAvatar(user.id, imageUri);
        if (uploadResult.url) {
          await updateUserProfile({ avatar_url: uploadResult.url });
          Alert.alert("Success", "Avatar updated!");
        }
      } else if (type === "banner") {
        uploadResult = await uploadBanner(user.id, imageUri);
        if (uploadResult.url) {
          await updateUserProfile({ banner_url: uploadResult.url });
          Alert.alert("Success", "Banner updated!");
        }
      } else if (type === "work") {
        uploadResult = await uploadFeaturedWork(user.id, imageUri);
        if (uploadResult.url) {
          // Add to featured_works table
          const { error } = await supabase.from("featured_works").insert({
            user_id: user.id,
            image_url: uploadResult.url,
            display_order: featuredWorks.length,
          });

          if (error) throw error;
          Alert.alert("Success", "Featured work added!");
        }
      }

      if (uploadResult.error) {
        throw uploadResult.error;
      }

      loadProfileData();
    } catch (error) {
      console.error("Upload error:", error);
      Alert.alert("Error", "Failed to upload image");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDeleteFeaturedWork = (work) => {
    Alert.alert(
      "Delete Work",
      "Are you sure you want to delete this featured work?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              // Delete from storage
              const { success, error: storageError } = await deleteFeaturedWork(
                work.image_url
              );

              if (!success) throw storageError;

              // Delete from database
              const { error: dbError } = await supabase
                .from("featured_works")
                .delete()
                .eq("id", work.id);

              if (dbError) throw dbError;

              Alert.alert("Success", "Featured work deleted");
              loadProfileData();
            } catch (error) {
              console.error("Delete error:", error);
              Alert.alert("Error", "Failed to delete work");
            }
          },
        },
      ]
    );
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

  // ✅ FIXED: Show login prompt if no user
  if (!user) {
    return (
      <SafeAreaView style={profileStyles.container}>
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <Text style={{ color: "#A9A9A9", fontSize: 16 }}>
            Please log in to view your profile
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (loading) {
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
          <TouchableOpacity
            style={profileStyles.settingsButton}
            onPress={goToSettings}
          >
            <View style={profileStyles.settingButtonWrapper}>
              <Image
                source={require("../../assets/mainIcons/settingsIcon.png")}
                style={profileStyles.settingsIcon}
              />
            </View>
          </TouchableOpacity>
        </View>

        {/* Profile Banner - Clickable for Preview */}
        <TouchableOpacity
          style={profileStyles.profileBanner}
          onPress={() => openFullScreenImage(profile?.banner_url, "Banner Image")}
          disabled={uploadingImage}
          activeOpacity={0.9}
        >
          <Image
            source={
              profile?.banner_url
                ? { uri: profile.banner_url }
                : require("../../assets/coverphoto.jpg")
            }
            style={profileStyles.bannerImage}
            resizeMode="cover"
          />
          {uploadingImage && (
            <View
              style={[
                profileStyles.bannerOverlay,
                { backgroundColor: "rgba(0,0,0,0.6)" },
              ]}
            >
              <ActivityIndicator size="large" color="#FFC107" />
            </View>
          )}
          
          {/* Avatar - Clickable for Preview */}
          <TouchableOpacity
            style={profileStyles.avatarWrapper}
            onPress={() => openFullScreenImage(profile?.avatar_url, "Profile Picture")}
            disabled={uploadingImage}
            activeOpacity={0.8}
          >
            <Image
              source={
                profile?.avatar_url
                  ? { uri: profile.avatar_url }
                  : require("../../assets/avatar.jpg")
              }
              style={profileStyles.avatar}
              resizeMode="cover"
            />
            {uploadingImage && (
              <View style={profileStyles.avatarEditOverlay}>
                <ActivityIndicator size="small" color="#19191D" />
              </View>
            )}
          </TouchableOpacity>
        </TouchableOpacity>

        {/* Name and Stats */}
        <View style={profileStyles.nameContainer}>
          <Text style={profileStyles.nameText}>
            {profile?.full_name || "User Name"}
          </Text>
          {isUserAdmin && (
            <TouchableOpacity
              style={profileStyles.adminAccessButton}
              onPress={() => router.push("/admin")}
            >
              <Image
                source={require("../../assets/mainIcons/admin.png")}
                style={profileStyles.adminAccessIcon}
              />
              <Text style={profileStyles.adminAccessText}>Admin Panel</Text>
            </TouchableOpacity>
          )}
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

        {/* Featured Works - Clickable for Preview */}
        <View style={profileStyles.section}>
          <View style={profileStyles.sectionHeader}>
            <Text style={profileStyles.sectionTitle}>Featured Works</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={profileStyles.worksScrollContainer}
          >
            {featuredWorks.length > 0 ? (
              featuredWorks.map((work) => (
                <TouchableOpacity
                  key={work.id}
                  style={profileStyles.workCard}
                  onPress={() => openFullScreenImage(work.image_url, "Featured Work")}
                  onLongPress={() => handleDeleteFeaturedWork(work)}
                  activeOpacity={0.7}
                >
                  <Image
                    source={{ uri: work.image_url }}
                    style={profileStyles.workImage}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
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
                  <TouchableOpacity
                    onPress={() => openFullScreenImage(review.rater?.avatar_url, `${review.rater?.full_name || 'Anonymous'}'s Profile`)}
                    activeOpacity={0.7}
                  >
                    <Image
                      source={
                        review.rater?.avatar_url
                          ? { uri: review.rater.avatar_url }
                          : require("../../assets/avatar.jpg")
                      }
                      style={profileStyles.reviewerAvatar}
                    />
                  </TouchableOpacity>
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
              <Image
                source={require("../../assets/mainIcons/profile/empty_reviews.png")}
                style={profileStyles.emptyIconImage}
              />
              <Text style={profileStyles.emptyText}>No reviews yet</Text>
              <Text style={profileStyles.emptySubtext}>
                Complete services to receive reviews!
              </Text>
            </View>
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Full Screen Image Modal */}
      <FullScreenImage
        visible={fullScreenImage.visible}
        imageUrl={fullScreenImage.url}
        title={fullScreenImage.title}
        onClose={closeFullScreenImage}
      />
    </SafeAreaView>
  );
};

export default Profile;