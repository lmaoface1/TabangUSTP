import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import {
  getUserSkills,
  getAllSkills,
  addUserSkill,
  removeUserSkill,
} from "../../services/profileService";

const ManageSkills = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userSkills, setUserSkills] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");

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

  const categories = ["All", ...new Set(allSkills.map(s => s.category).filter(Boolean))];

  const filteredSkills = selectedCategory === "All"
    ? allSkills
    : allSkills.filter(s => s.category === selectedCategory);

  const userSkillIds = userSkills.map(us => us.skill_id);

  const handleToggleSkill = async (skill) => {
    const hasSkill = userSkillIds.includes(skill.id);
    
    if (hasSkill) {
      const userSkill = userSkills.find(us => us.skill_id === skill.id);
      const { error } = await removeUserSkill(userSkill.id);
      if (error) {
        Alert.alert("Error", "Failed to remove skill");
      } else {
        loadSkills();
      }
    } else {
      const { error } = await addUserSkill(skill.id);
      if (error) {
        Alert.alert("Error", "Failed to add skill");
      } else {
        loadSkills();
      }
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
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Manage Skills</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Your Skills */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Skills ({userSkills.length})</Text>
          <View style={styles.skillsContainer}>
            {userSkills.length > 0 ? (
              userSkills.map((us) => (
                <TouchableOpacity
                  key={us.id}
                  style={styles.skillBadgeActive}
                  onPress={() => handleToggleSkill(us.skills)}
                >
                  <Text style={styles.skillTextActive}>{us.skills.name}</Text>
                  <Text style={styles.removeIcon}>✕</Text>
                </TouchableOpacity>
              ))
            ) : (
              <Text style={styles.emptyText}>No skills added yet. Add some below!</Text>
            )}
          </View>
        </View>

        {/* Category Filter */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Browse Skills</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryChip,
                  selectedCategory === cat && styles.categoryChipActive
                ]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={[
                  styles.categoryText,
                  selectedCategory === cat && styles.categoryTextActive
                ]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Available Skills */}
        <View style={styles.section}>
          <View style={styles.skillsGrid}>
            {filteredSkills.map((skill) => {
              const hasSkill = userSkillIds.includes(skill.id);
              return (
                <TouchableOpacity
                  key={skill.id}
                  style={[styles.skillItem, hasSkill && styles.skillItemActive]}
                  onPress={() => handleToggleSkill(skill)}
                >
                  <Text style={[styles.skillItemText, hasSkill && styles.skillItemTextActive]}>
                    {skill.name}
                  </Text>
                  {hasSkill && <Text style={styles.checkIcon}>✓</Text>}
                </TouchableOpacity>
              );
            })}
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
    fontSize: 24,
    color: "#FFC107",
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
  categoriesScroll: {
    marginBottom: 16,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#2C2C2E",
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#3a3a3a",
  },
  categoryChipActive: {
    backgroundColor: "#FFC107",
    borderColor: "#FFC107",
  },
  categoryText: {
    fontSize: 14,
    color: "#A9A9A9",
    fontWeight: "600",
  },
  categoryTextActive: {
    color: "#19191D",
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
};

export default ManageSkills;