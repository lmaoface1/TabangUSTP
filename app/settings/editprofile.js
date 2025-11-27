import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import {
  getUserProfile,
  updateUserProfile,
} from "../../services/profileService";
import { uploadAvatar, uploadBanner } from "../../services/storageService";

const EditProfile = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(null); // 'avatar' or 'banner'
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    bio: "",
    avatar_url: "",
    banner_url: "",
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const { data } = await getUserProfile();
    if (data) {
      setProfile(data);
      setFormData({
        first_name: data.first_name || "",
        last_name: data.last_name || "",
        bio: data.bio || "",
        avatar_url: data.avatar_url || "",
        banner_url: data.banner_url || "",
      });
    }
    setLoading(false);
  };

  const pickImage = async (type) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please grant camera roll permission");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: type === "avatar" ? [1, 1] : [16, 9],
      quality: 0.8,
    });

    if (result.canceled) return;

    // Upload to Supabase Storage
    setUploadingImage(type);
    const imageUri = result.assets[0].uri;

    try {
      let uploadResult;

      if (type === "avatar") {
        uploadResult = await uploadAvatar(user.id, imageUri);
      } else {
        uploadResult = await uploadBanner(user.id, imageUri);
      }

      if (uploadResult.error) throw uploadResult.error;

      // Update form data with new URL
      setFormData((prev) => ({
        ...prev,
        [type === "avatar" ? "avatar_url" : "banner_url"]: uploadResult.url,
      }));

      Alert.alert(
        "Success",
        `${type === "avatar" ? "Avatar" : "Banner"} uploaded!`
      );
    } catch (error) {
      console.error("Upload error:", error);
      Alert.alert("Error", "Failed to upload image");
    } finally {
      setUploadingImage(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const { error } = await updateUserProfile(formData);
    setSaving(false);

    if (error) {
      Alert.alert("Error", "Failed to update profile");
    } else {
      Alert.alert("Success", "Profile updated successfully", [
        { text: "OK", onPress: () => router.back() },
      ]);
    }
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

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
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
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <TouchableOpacity onPress={handleSave} disabled={saving}>
            <Text style={[styles.saveButton, saving && { opacity: 0.5 }]}>
              {saving ? "Saving..." : "Save"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Banner Image */}
        <TouchableOpacity
          style={styles.bannerContainer}
          onPress={() => pickImage("banner")}
          disabled={uploadingImage !== null}
        >
          <Image
            source={
              formData.banner_url
                ? { uri: formData.banner_url }
                : require("../../assets/coverphoto.jpg")
            }
            style={styles.bannerImage}
          />
          <View style={styles.bannerOverlay}>
            {uploadingImage === "banner" ? (
              <ActivityIndicator size="large" color="#FFF" />
            ) : (
              <View style={styles.changePhotoContainer}>
                <Image
                  source={require("../../assets/settingIcons/camera.png")}
                  style={styles.cameraIcon}
                />
                <Text style={styles.changePhotoText}> Change Banner</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>

        {/* Avatar */}
        <TouchableOpacity
          style={styles.avatarContainer}
          onPress={() => pickImage("avatar")}
          disabled={uploadingImage !== null}
        >
          <Image
            source={
              formData.avatar_url
                ? { uri: formData.avatar_url }
                : require("../../assets/avatar.jpg")
            }
            style={styles.avatar}
          />
          <View style={styles.avatarOverlay}>
            {uploadingImage === "avatar" ? (
              <ActivityIndicator size="small" color="#19191D" />
            ) : (
              <Image
                source={require("../../assets/settingIcons/camera.png")}
                style={styles.cameraIcon2}
              />
            )}
          </View>
        </TouchableOpacity>

        {/* Form */}
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>First Name</Text>
            <TextInput
              style={styles.input}
              value={formData.first_name}
              onChangeText={(text) =>
                setFormData((prev) => ({ ...prev, first_name: text }))
              }
              placeholder="Enter first name"
              placeholderTextColor="#666"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Last Name</Text>
            <TextInput
              style={styles.input}
              value={formData.last_name}
              onChangeText={(text) =>
                setFormData((prev) => ({ ...prev, last_name: text }))
              }
              placeholder="Enter last name"
              placeholderTextColor="#666"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Bio</Text>
            <TextInput
              style={[styles.input, styles.bioInput]}
              value={formData.bio}
              onChangeText={(text) =>
                setFormData((prev) => ({ ...prev, bio: text }))
              }
              placeholder="Tell others about yourself..."
              placeholderTextColor="#666"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = {
  container: {
    flex: 1,
    backgroundColor: "#19191D",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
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
    height: 20,
    width: 20,
    marginRight: 15,
    tintColor: "#FFC107",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#ffffff",
  },
  saveButton: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFC107",
  },
  bannerContainer: {
    height: 150,
    position: "relative",
  },
  bannerImage: {
    width: "100%",
    height: "100%",
  },
  bannerOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  changePhotoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  cameraIcon: {
    height: 20,
    width: 20,
    tintColor: "#ffffffff",
  },
  cameraIcon2: {
    height: 15,
    width: 15,
    tintColor: "#ffffffff",
  },
  changePhotoText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  avatarContainer: {
    alignSelf: "center",
    marginTop: -50,
    marginBottom: 24,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: "#FFC107",
  },
  avatarOverlay: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#FFC107",
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarOverlayText: {
    fontSize: 14,
  },
  form: {
    paddingHorizontal: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#A9A9A9",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#2C2C2E",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: "#ffffff",
    borderWidth: 1,
    borderColor: "#3a3a3a",
  },
  bioInput: {
    minHeight: 120,
    paddingTop: 16,
  },
};

export default EditProfile;
