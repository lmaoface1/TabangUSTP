import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
} from "react-native";
import profileStyles from "../../styles/profileStyles";
import { useRouter } from "expo-router";

const Profile = () => {
  const router = useRouter();

  const [fullName, setFullName] = useState("John Roland Samblacenio");
  const [modalVisible, setModalVisible] = useState(false);

  const skills = ["Graphic Design", "Web Dev", "Digital Art"];

  const featuredWorks = [
    {
      id: 1,
      image:
        "https://i.pinimg.com/1200x/5e/88/ed/5e88ed774a4fa21fac299e2be60b8f91.jpg",
    },
    {
      id: 2,
      image:
        "https://i.pinimg.com/736x/14/22/31/1422316ba149f1a986182b9e4b3864e3.jpg",
    },
    {
      id: 3,
      image:
        "https://i.pinimg.com/1200x/53/8c/93/538c938b0f2f6c2fd919e1775c2d85d2.jpg",
    },
  ];

  const handleEditProfile = () => {
    setModalVisible(false);
    // Add edit profile logic here
  };

  const handleLogout = () => {
    setModalVisible(false);
    router.replace("/login");
    // Add logout logic here
  };

  return (
    <SafeAreaView style={profileStyles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={profileStyles.header}>
          <Text style={profileStyles.headerTitle}>Profile</Text>
          <TouchableOpacity
            style={profileStyles.settingsButton}
            onPress={() => setModalVisible(true)}
          >
            <Text style={profileStyles.settingsIcon}>⚙️</Text>
          </TouchableOpacity>
        </View>

        {/* Profile Banner with Image */}
        <View style={profileStyles.profileBanner}>
          <Image
            source={{
              uri: "https://i.pinimg.com/originals/f5/36/01/f53601133f236d1cb167ac19f05a3d60.gif",
            }}
            style={profileStyles.bannerImage}
            resizeMode="cover"
          />
          <View style={profileStyles.bannerOverlay} />
          <View style={profileStyles.avatarWrapper}>
            <Image
              source={require("../../assets/john.png")}
              style={profileStyles.avatar}
              resizeMode="cover"
            />
          </View>
        </View>

        {/* Name */}
        <View style={profileStyles.nameContainer}>
          <Text style={profileStyles.nameText}>{fullName}</Text>
        </View>

        {/* About Me Section */}
        <View style={profileStyles.section}>
          <Text style={profileStyles.sectionTitle}>About Me</Text>
          <View style={profileStyles.aboutCard}>
            <Text style={profileStyles.aboutText}>
              Information Technology student passionate about web development
              and design.
            </Text>
            <View style={profileStyles.skillsContainer}>
              {skills.map((skill, index) => (
                <View key={index} style={profileStyles.skillBadge}>
                  <Text style={profileStyles.skillText}>{skill}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Featured Works Section */}
        <View style={profileStyles.section}>
          <Text style={profileStyles.sectionTitle}>Featured Works</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={profileStyles.worksScrollContainer}
          >
            {featuredWorks.map((work) => (
              <TouchableOpacity key={work.id} style={profileStyles.workCard}>
                <Image
                  source={{ uri: work.image }}
                  style={profileStyles.workImage}
                  resizeMode="cover"
                />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Add spacing at bottom */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Settings Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={profileStyles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <View style={profileStyles.modalContent}>
            <View style={profileStyles.modalHeader}>
              <Text style={profileStyles.modalTitle}>Settings</Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={profileStyles.closeButton}
              >
                <Text style={profileStyles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={profileStyles.modalOption}
              onPress={handleEditProfile}
            >
              <Text style={profileStyles.modalOptionIcon}>✏️</Text>
              <Text style={profileStyles.modalOptionText}>Edit Profile</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[profileStyles.modalOption, profileStyles.logoutOption]}
              onPress={handleLogout}
            >
              <Text style={profileStyles.modalOptionIcon}>🚪</Text>
              <Text
                style={[
                  profileStyles.modalOptionText,
                  profileStyles.logoutText,
                ]}
              >
                Logout
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

export default Profile;
