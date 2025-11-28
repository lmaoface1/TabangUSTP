import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  StyleSheet,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import {
  getUserSkills,
  getAllSkills,
  addUserSkill,
  removeUserSkill,
} from "../../services/profileService";
import { Linking } from "react-native";

const ManageSkills = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userSkills, setUserSkills] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadSkills();
  }, []);

  const loadSkills = async () => {
    const [userRes, allRes] = await Promise.all([
      getUserSkills(),
      getAllSkills(),
    ]);
    if (userRes.data) setUserSkills(userRes.data);
    if (allRes.data) setAllSkills(allRes.data);
    setLoading(false);
  };

  // ✅ FIXED: Extract skill IDs from nested structure
  const userSkillIds = userSkills.map((us) => us.skills?.id || us.skill_id);

  // ✅ FIXED: Complete handleToggleSkill function
  const handleToggleSkill = async (skill) => {
    // Extract the correct skill ID
    let skillId;

    if (skill.skills) {
      // This is from userSkills (has nested skills object)
      skillId = skill.skills.id;
    } else if (skill.skill_id) {
      // This is from userSkills (has skill_id property)
      skillId = skill.skill_id;
    } else {
      // This is from allSkills (has id property)
      skillId = skill.id;
    }

    console.log("🔍 Skill ID:", skillId);
    console.log("📋 User has these skill IDs:", userSkillIds);

    const hasSkill = userSkillIds.includes(skillId);
    console.log("✅ User has this skill?", hasSkill);

    if (hasSkill) {
      // REMOVING SKILL
      const userSkill = userSkills.find((us) => {
        const usSkillId = us.skills?.id || us.skill_id;
        return usSkillId === skillId;
      });

      if (!userSkill) {
        Alert.alert("Error", "Could not find skill to remove");
        return;
      }

      console.log("🗑️ Removing user_skill record ID:", userSkill.id);
      const { error } = await removeUserSkill(userSkill.id);

      if (error) {
        console.error("❌ Remove error:", error);
        Alert.alert("Error", "Failed to remove skill");
      } else {
        console.log("✅ Skill removed successfully");
        loadSkills(); // Refresh the list
      }
    } else {
      // ADDING SKILL
      console.log("➕ Adding skill ID:", skillId);
      const { error } = await addUserSkill(skillId);

      if (error) {
        console.error("❌ Add error:", error);

        // Check for duplicate error
        if (error.code === "23505") {
          Alert.alert("Already Added", "You already have this skill!");
        } else {
          Alert.alert("Error", `Failed to add skill: ${error.message}`);
        }
      } else {
        console.log("✅ Skill added successfully");
        loadSkills(); // Refresh the list
      }
    }
  };

  const handleSuggestSkill = () => {
    const email = "suggestions@tabangustp.com";
    const subject = "New Skill Suggestion";
    const body =
      "I would like to suggest the following skill be added to the app: \n\n[Your Skill Suggestion Here]";
    const url = `mailto:${email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    Linking.openURL(url).catch(() => {
      Alert.alert(
        "Error",
        "Could not open email client. Please send your suggestion to suggestions@tabangustp.com"
      );
    });
  };

  const filteredSkills = allSkills.filter((skill) =>
    skill.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const groupedSkills = filteredSkills.reduce((acc, skill) => {
    const category = skill.category || "Miscellaneous";
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(skill);
    return acc;
  }, {});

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
          <Text style={styles.headerTitle}>Manage Skills</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Your Skills */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Your Skills ({userSkills.length})
          </Text>
          <View style={styles.skillsContainer}>
            {userSkills.length > 0 ? (
              userSkills.map((us) => (
                <TouchableOpacity
                  key={us.id}
                  style={styles.skillBadgeActive}
                  onPress={() => handleToggleSkill(us)}
                >
                  <Text style={styles.skillTextActive}>{us.skills.name}</Text>
                  <Text style={styles.removeIcon}>✕</Text>
                </TouchableOpacity>
              ))
            ) : (
              <Text style={styles.emptyText}>
                No skills added yet. Add some below!
              </Text>
            )}
          </View>
        </View>

        {/* Search and Add Skills */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Browse Skills</Text>
          <View style={styles.searchContainer}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search for a skill..."
              placeholderTextColor="#A9A9A9"
              value={searchTerm}
              onChangeText={setSearchTerm}
            />
          </View>
        </View>

        {Object.keys(groupedSkills)
          .sort()
          .map((category) => (
            <View key={category} style={styles.section}>
              <Text style={styles.categoryTitle}>{category}</Text>
              <View style={styles.skillsGrid}>
                {groupedSkills[category].map((skill) => {
                  const hasSkill = userSkillIds.includes(skill.id);
                  return (
                    <TouchableOpacity
                      key={skill.id}
                      style={[
                        styles.skillItem,
                        hasSkill && styles.skillItemActive,
                      ]}
                      onPress={() => handleToggleSkill(skill)}
                    >
                      <Text
                        style={[
                          styles.skillItemText,
                          hasSkill && styles.skillItemTextActive,
                        ]}
                      >
                        {skill.name}
                      </Text>
                      {hasSkill && <Text style={styles.checkIcon}>✓</Text>}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))}

        <TouchableOpacity
          style={styles.suggestButton}
          onPress={handleSuggestSkill}
        >
          <Text style={styles.suggestButtonText}>
            Can't find a skill? Suggest one!
          </Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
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
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 14,
  },
  skillsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  skillBadgeActive: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFC107",
    borderRadius: 20,
    paddingVertical: 10,
    paddingLeft: 16,
    paddingRight: 12,
    gap: 8,
  },
  skillTextActive: {
    fontSize: 14,
    fontWeight: "600",
    color: "#19191D",
  },
  removeIcon: {
    fontSize: 14,
    color: "#19191D",
    fontWeight: "700",
  },
  emptyText: {
    color: "#A9A9A9",
    fontSize: 14,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFC107",
    marginBottom: 16,
    paddingBottom: 4,
  },
  skillsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  skillItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2C2C2E",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#3a3a3a",
    gap: 8,
  },
  skillItemActive: {
    borderColor: "#FFC107",
    backgroundColor: "rgba(255, 193, 7, 0.1)",
  },
  skillItemText: {
    fontSize: 14,
    color: "#ffffff",
  },
  skillItemTextActive: {
    color: "#FFC107",
    fontWeight: "600",
  },
  checkIcon: {
    fontSize: 14,
    color: "#FFC107",
    fontWeight: "700",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2C2C2E",
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#3a3a3a",
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    height: 50,
    color: "#ffffff",
    fontSize: 16,
  },
  suggestButton: {
    marginHorizontal: 20,
    marginTop: 8,
    padding: 16,
    backgroundColor: "#2C2C2E",
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#3a3a3a",
  },
  suggestButtonText: {
    color: "#FFC107",
    fontSize: 15,
    fontWeight: "600",
  },
});

export default ManageSkills;
