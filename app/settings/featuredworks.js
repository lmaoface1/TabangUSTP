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
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import {
  getFeaturedWorks,
  addFeaturedWork,
  deleteFeaturedWork,
} from "../../services/featuredWorksService";
import FullScreenImage from "../../components/FullScreenImage";

const FeaturedWorks = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [works, setWorks] = useState([]);
  const [fullScreenImage, setFullScreenImage] = useState({
    visible: false,
    url: null,
    title: "",
  });

  // Open fullscreen image
  const openFullScreenImage = (imageUrl, title = "Featured Work") => {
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
    loadWorks();
  }, []);

  const loadWorks = async () => {
    const { data } = await getFeaturedWorks();
    if (data) setWorks(data);
    setLoading(false);
  };

  const handleAddWork = async () => {
    if (uploading) return; // Prevent multiple uploads

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Please grant camera roll permission");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.8,
      aspect: [1, 1],
    });

    if (!result.canceled) {
      setUploading(true);
      const uri = result.assets[0].uri;

      console.log("📤 Starting upload...");

      const { data, error } = await addFeaturedWork(uri);

      setUploading(false);

      if (error) {
        console.error("Upload error:", error);
        Alert.alert("Error", "Failed to add featured work. Please try again.");
      } else {
        console.log("✅ Upload complete!");
        Alert.alert("Success", "Featured work added successfully!");
        loadWorks();
      }
    }
  };

  const handleDeleteWork = (work) => {
    Alert.alert(
      "Delete Work",
      "Are you sure you want to delete this featured work?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const { error } = await deleteFeaturedWork(work.id);
            if (error) {
              Alert.alert("Error", "Failed to delete work");
            } else {
              Alert.alert("Success", "Featured work deleted!");
              loadWorks();
            }
          },
        },
      ]
    );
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
          <Text style={styles.headerTitle}>Featured Works</Text>
          <TouchableOpacity
            onPress={handleAddWork}
            disabled={uploading}
            style={{ opacity: uploading ? 0.5 : 1 }}
          >
            <Text style={styles.addButton}>
              {uploading ? "Uploading..." : "+ Add"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoIcon}>💡</Text>
          <Text style={styles.infoText}>
            Showcase your best work to potential clients. Tap on any image to view it in fullscreen, long press to delete.
          </Text>
        </View>

        {/* Upload Progress */}
        {uploading && (
          <View style={styles.uploadingCard}>
            <ActivityIndicator size="small" color="#FFC107" />
            <Text style={styles.uploadingText}>Uploading image...</Text>
          </View>
        )}

        {/* Works Grid */}
        <View style={styles.worksGrid}>
          {works.map((work) => (
            <TouchableOpacity
              key={work.id}
              style={styles.workCard}
              onPress={() => openFullScreenImage(work.image_url, "Featured Work")}
              onLongPress={() => handleDeleteWork(work)}
              activeOpacity={0.7}
            >
              <Image
                source={{ uri: work.image_url }}
                style={styles.workImage}
                resizeMode="cover"
              />
              <View style={styles.deleteOverlay}>
                <Text style={styles.deleteText}>Long press to delete</Text>
              </View>
            </TouchableOpacity>
          ))}

          {/* Add Card */}
          {!uploading && (
            <TouchableOpacity style={styles.addCard} onPress={handleAddWork}>
              <Text style={styles.addCardIcon}>+</Text>
              <Text style={styles.addCardText}>Add Work</Text>
            </TouchableOpacity>
          )}
        </View>

        {works.length === 0 && !uploading && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🖼️</Text>
            <Text style={styles.emptyTitle}>No featured works yet</Text>
            <Text style={styles.emptySubtitle}>
              Add images of your work to showcase your skills
            </Text>
          </View>
        )}

        <View style={{ height: 40 }} />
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
    width: 20,
    height: 20,
    marginRight: 15,
    tintColor: "#FFC107",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#ffffff",
  },
  addButton: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFC107",
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 193, 7, 0.1)",
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 193, 7, 0.3)",
  },
  infoIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: "#A9A9A9",
    lineHeight: 20,
  },
  uploadingCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2C2C2E",
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
  },
  uploadingText: {
    fontSize: 14,
    color: "#FFC107",
    marginLeft: 12,
    fontWeight: "600",
  },
  worksGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    gap: 12,
  },
  workCard: {
    width: "47%",
    aspectRatio: 1,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#2C2C2E",
  },
  workImage: {
    width: "100%",
    height: "100%",
  },
  deleteOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingVertical: 8,
    alignItems: "center",
  },
  deleteText: {
    fontSize: 12,
    color: "#FFC107",
    fontWeight: "600",
  },
  addCard: {
    width: "47%",
    aspectRatio: 1,
    borderRadius: 16,
    backgroundColor: "#2C2C2E",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#FFC107",
    borderStyle: "dashed",
  },
  addCardIcon: {
    fontSize: 40,
    color: "#FFC107",
    marginBottom: 8,
  },
  addCardText: {
    fontSize: 14,
    color: "#FFC107",
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#A9A9A9",
    textAlign: "center",
    paddingHorizontal: 20,
  },
};

export default FeaturedWorks;