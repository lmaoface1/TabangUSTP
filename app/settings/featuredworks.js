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

const FeaturedWorks = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [works, setWorks] = useState([]);

  useEffect(() => {
    loadWorks();
  }, []);

  const loadWorks = async () => {
    const { data } = await getFeaturedWorks();
    if (data) setWorks(data);
    setLoading(false);
  };

  const handleAddWork = async () => {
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
      const uri = result.assets[0].uri;
      const { error } = await addFeaturedWork(uri);
      if (error) {
        Alert.alert("Error", "Failed to add featured work");
      } else {
        loadWorks();
      }
    }
  };

  const handleDeleteWork = (workId) => {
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
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Featured Works</Text>
          <TouchableOpacity onPress={handleAddWork}>
            <Text style={styles.addButton}>+ Add</Text>
          </TouchableOpacity>
        </View>

        {/* Info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoIcon}>💡</Text>
          <Text style={styles.infoText}>
            Showcase your best work to potential clients. Long press on any image to delete it.
          </Text>
        </View>

        {/* Works Grid */}
        <View style={styles.worksGrid}>
          {works.map((work) => (
            <TouchableOpacity
              key={work.id}
              style={styles.workCard}
              onLongPress={() => handleDeleteWork(work.id)}
            >
              <Image source={{ uri: work.image_url }} style={styles.workImage} />
              <View style={styles.deleteOverlay}>
                <Text style={styles.deleteText}>Hold to delete</Text>
              </View>
            </TouchableOpacity>
          ))}

          {/* Add Card */}
          <TouchableOpacity style={styles.addCard} onPress={handleAddWork}>
            <Text style={styles.addCardIcon}>+</Text>
            <Text style={styles.addCardText}>Add Work</Text>
          </TouchableOpacity>
        </View>

        {works.length === 0 && (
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
    fontSize: 24,
    color: "#FFC107",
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
    marginBottom: 24,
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
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingVertical: 8,
    alignItems: "center",
  },
  deleteText: {
    fontSize: 12,
    color: "#A9A9A9",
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
    paddingHorizontal: 40,
  },
};

export default FeaturedWorks;