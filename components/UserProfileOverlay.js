import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../lib/supabase";

const UserProfileOverlay = ({ visible, onClose, user }) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!visible || !user?.id) {
      setProfile(null);
      setLoading(true);
      return;
    }

    let channel;

    const setupSubscription = () => {
      channel = supabase
        .channel(`public:profiles:${user.id}`)
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${user.id}` }, (payload) => {
          setProfile(prev => (prev ? { ...prev, ...payload.new } : payload.new));
        })
        .subscribe();
    };

    fetchUserProfile(user.id, setupSubscription);

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [visible, user?.id]);

  const fetchUserProfile = async (userId, setupSubscription) => {
    setLoading(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("*, skills:user_skills(skills(id, name))")
      .eq("id", userId)
      .single();

    if (error) {
      console.error("Error fetching user profile:", error);
    } else {
      setProfile(data);
      setupSubscription();
    }
    setLoading(false);
  };

  if (!visible) {
    return null;
  }

  const renderStars = (rating) => {
    const fullStars = Math.floor(rating);
    return Array.from({ length: 5 }, (_, i) => (
      <Text key={i} style={styles.ratingStar}>
        {i < fullStars ? "★" : "☆"}
      </Text>
    ));
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.backButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#FFC107" />
          </View>
        ) : profile ? (
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.profileBanner}>
              <Image
                source={{
                  uri:
                    profile.banner_url ||
                    "https://i.pinimg.com/originals/f5/36/01/f53601133f236d1cb167ac19f05a3d60.gif",
                }}
                style={styles.bannerImage}
              />
              <View style={styles.avatarWrapper}>
                <Image
                  source={{ uri: profile.avatar_url }}
                  style={styles.avatar}
                />
              </View>
            </View>
            <View style={styles.nameContainer}>
              <Text style={styles.nameText}>
                {profile.first_name} {profile.last_name}
              </Text>
              <View style={styles.ratingContainer}>
                {renderStars(profile.rating)}
                <Text style={styles.ratingText}>
                  {profile.rating ? profile.rating.toFixed(1) : "0.0"}
                </Text>
              </View>
            </View>
            <View style={styles.section}>
              <View style={styles.aboutCard}>
                <Text style={styles.sectionTitle}>About</Text>
                <Text style={styles.aboutText}>
                  {profile.bio || "This user hasn't added a bio yet."}
                </Text>
              </View>
            </View>
          </ScrollView>
        ) : (
          <View style={styles.loadingContainer}>
            <Text style={styles.errorText}>Could not load user profile.</Text>
          </View>
        )}
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#19191D",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    color: "#A9A9A9",
    fontSize: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "flex-start",
    padding: 16,
    alignItems: "center",
  },
  backButton: {
    backgroundColor: "rgba(42, 42, 46, 0.8)",
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    color: "#FFF",
    fontSize: 22,
    fontWeight: "400",
  },
  profileBanner: {
    height: 180,
    position: "relative",
    marginBottom: 60,
  },
  bannerImage: {
    width: "100%",
    height: "100%",
  },
  avatarWrapper: {
    position: "absolute",
    bottom: -50,
    alignSelf: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: "#19191D",
  },
  nameContainer: {
    alignItems: "center",
    marginBottom: 24,
  },  
  nameText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFF",
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  ratingStar: {
    fontSize: 18,
    color: "#FFC107",
  },
  ratingText: {
    fontSize: 16,
    color: "#FFF",
    marginLeft: 8,
    fontWeight: "600",
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  aboutCard: {
    backgroundColor: "#2A2A2E",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#3A3A3E",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFF",
    marginBottom: 12,
  },
  aboutText: {
    fontSize: 15,
    color: "#A9A9A9",
    lineHeight: 22,
  },
});

export default UserProfileOverlay;