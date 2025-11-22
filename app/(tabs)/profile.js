import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  RefreshControl,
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
  getAllSkills,
  addUserSkill,
  removeUserSkill,
} from "../../services/profileService";
import {
  getFeaturedWorks,
  addFeaturedWork,
  deleteFeaturedWork,
} from "../../services/featuredWorksService";
import EditProfileModal from "../../components/EditProfileModal";
import SkillsModal from "../../components/SkillsModal";

const Profile = () => {
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [profile, setProfile] = useState(null);
  const [userSkills, setUserSkills] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [featuredWorks, setFeaturedWorks] = useState([]);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [skillsModalVisible, setSkillsModalVisible] = useState(false);

  useEffect(() => {
    loadProfileData();

    const channel = supabase
      .channel(`public:profiles:${user?.id}`)
      .on('postgres_changes', { event: '*', schema: 'public' }, 
        () => loadProfileData()
      ).subscribe();

    return () => supabase.removeChannel(channel);
  }, [user]);

  const loadProfileData = async () => {
    try {
      // Load profile
      const { data: profileData } = await getUserProfile();
      if (profileData) {
        setProfile(profileData);
      }

      // Load skills
      const { data: skillsData } = await getUserSkills();
      if (skillsData) {
        setUserSkills(skillsData);
      }

      // Load all available skills
      const { data: allSkillsData } = await getAllSkills();
      if (allSkillsData) {
        setAllSkills(allSkillsData);
      }

      // Load featured works
      const { data: worksData } = await getFeaturedWorks();
      if (worksData) {
        setFeaturedWorks(worksData);
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadProfileData();
  };

  const goToSettings = () => {
    router.push("/settings");
  };

  const handleSaveProfile = async (formData) => {
    const { error } = await updateUserProfile(formData);
    if (error) {
      Alert.alert("Error", "Failed to update profile");
    } else {
      Alert.alert("Success", "Profile updated successfully");
      setEditModalVisible(false);
      loadProfileData();
    }
  };

  const handleAddSkill = async (skillId) => {
    const { error } = await addUserSkill(skillId);
    if (error) {
      Alert.alert("Error", "Failed to add skill");
    } else {
      loadProfileData();
    }
  };

  const handleRemoveSkill = async (userSkillId) => {
    const { error } = await removeUserSkill(userSkillId);
    if (error) {
      Alert.alert("Error", "Failed to remove skill");
    } else {
      loadProfileData();
    }
  };

  const pickImage = async (type) => {
    // Request permission
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please grant camera roll permission");
      return;
    }

    // Pick image
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: type === "avatar" ? [1, 1] : [16, 9],
      quality: 0.8,
    });

    if (!result.canceled) {
      const imageUri = result.assets[0].uri;

      // For now, just update locally
      // In production, you'd upload to Supabase Storage first
      if (type === "avatar") {
        await updateUserProfile({ avatar_url: imageUri });
      } else {
        await updateUserProfile({ banner_url: imageUri });
      }
      loadProfileData();
    }
  };

  const handleAddFeaturedWork = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please grant camera roll permission");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      const imageUri = result.assets[0].uri;
      const { error } = await addFeaturedWork(imageUri);

      if (error) {
        Alert.alert("Error", "Failed to add featured work");
      } else {
        loadProfileData();
      }
    }
  };

  const handleDeleteFeaturedWork = (workId) => {
    Alert.alert(
      "Delete Work",
      "Are you sure you want to delete this featured work?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const { error } = await deleteFeaturedWork(workId);
            if (error) {
              Alert.alert("Error", "Failed to delete work");
            } else {
              loadProfileData();
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={profileStyles.container}>
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={profileStyles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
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

        {/* Profile Banner with Image */}
        <TouchableOpacity
          style={profileStyles.profileBanner}
          onPress={() => pickImage("banner")}
          activeOpacity={0.8}
        >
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
          <View style={profileStyles.bannerOverlay}>
            <Text style={profileStyles.editBannerText}>📷 Change Banner</Text>
          </View>

          <TouchableOpacity
            style={profileStyles.avatarWrapper}
            onPress={() => pickImage("avatar")}
            activeOpacity={0.8}
          >
            <Image
              source={
                profile?.avatar_url
                  ? { uri: profile.avatar_url }
                  : require("../../assets/john.png")
              }
              style={profileStyles.avatar}
              resizeMode="cover"
            />
            <View style={profileStyles.avatarEditOverlay}>
              <Text style={profileStyles.avatarEditText}>📷</Text>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>

        {/* Name and Edit Button */}
        <View style={profileStyles.nameContainer}>
          <Text style={profileStyles.nameText}>
            {profile?.full_name || "User Name"}
          </Text>
          <TouchableOpacity
            style={profileStyles.editButton}
            onPress={() => setEditModalVisible(true)}
          >
            <Text style={profileStyles.editButtonText}>✏️ Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* About Me Section */}
        <View style={profileStyles.section}>
          <View style={profileStyles.sectionHeader}>
            <Text style={profileStyles.sectionTitle}>About Me</Text>
            <TouchableOpacity onPress={() => setEditModalVisible(true)}>
              <Text style={profileStyles.editIcon}>✏️</Text>
            </TouchableOpacity>
          </View>
          <View style={profileStyles.aboutCard}>
            <Text style={profileStyles.aboutText}>
              {profile?.bio || "No bio added yet. Tap edit to add one!"}
            </Text>
          </View>
        </View>

        {/* Skills Section */}
        <View style={profileStyles.section}>
          <View style={profileStyles.sectionHeader}>
            <Text style={profileStyles.sectionTitle}>Skills</Text>
            <TouchableOpacity onPress={() => setSkillsModalVisible(true)}>
              <Text style={profileStyles.editIcon}>✏️</Text>
            </TouchableOpacity>
          </View>
          <View style={profileStyles.skillsContainer}>
            {userSkills.length > 0 ? (
              userSkills.map((us) => (
                <View key={us.id} style={profileStyles.skillBadge}>
                  <Text style={profileStyles.skillText}>{us.skills.name}</Text>
                </View>
              ))
            ) : (
              <TouchableOpacity
                style={profileStyles.addSkillButton}
                onPress={() => setSkillsModalVisible(true)}
              >
                <Text style={profileStyles.addSkillText}>+ Add Skills</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Featured Works Section */}
        <View style={profileStyles.section}>
          <View style={profileStyles.sectionHeader}>
            <Text style={profileStyles.sectionTitle}>Featured Works</Text>
            <TouchableOpacity onPress={handleAddFeaturedWork}>
              <Text style={profileStyles.editIcon}>+</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={profileStyles.worksScrollContainer}
          >
            {featuredWorks.map((work) => (
              <TouchableOpacity
                key={work.id}
                style={profileStyles.workCard}
                onLongPress={() => handleDeleteFeaturedWork(work.id)}
              >
                <Image
                  source={{ uri: work.image_url }}
                  style={profileStyles.workImage}
                  resizeMode="cover"
                />
                <View style={profileStyles.workDeleteOverlay}>
                  <Text style={profileStyles.workDeleteText}>🗑️</Text>
                </View>
              </TouchableOpacity>
            ))}

            {featuredWorks.length === 0 && (
              <TouchableOpacity
                style={profileStyles.addWorkCard}
                onPress={handleAddFeaturedWork}
              >
                <Text style={profileStyles.addWorkIcon}>+</Text>
                <Text style={profileStyles.addWorkText}>Add Work</Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>

        {/* Add spacing at bottom */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Edit Profile Modal */}
      <EditProfileModal
        visible={editModalVisible}
        onClose={() => setEditModalVisible(false)}
        profile={profile}
        onSave={handleSaveProfile}
      />

      {/* Skills Modal */}
      <SkillsModal
        visible={skillsModalVisible}
        onClose={() => setSkillsModalVisible(false)}
        userSkills={userSkills}
        allSkills={allSkills}
        onAddSkill={handleAddSkill}
        onRemoveSkill={handleRemoveSkill}
      />
    </SafeAreaView>
  );
};

export default Profile;
