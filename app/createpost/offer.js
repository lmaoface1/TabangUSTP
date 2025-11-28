import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  ActivityIndicator,
  Modal,
  StyleSheet,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useRouter } from "expo-router";
import offerStyles from "../../styles/offerStyles";
import { createOffer } from "../../services/offerService";
import { getUserCredits, getUserSkills, getAllSkills } from "../../services/profileService";

export default function Offer() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [userCredits, setUserCredits] = useState(0);
  const [skillTitle, setSkillTitle] = useState("");
  const [description, setDescription] = useState("");
  const [timeAvailable, setTimeAvailable] = useState("1 hour");
  const [category, setCategory] = useState("");
  
  // Skills data
  const [userSkills, setUserSkills] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showSkillPicker, setShowSkillPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setInitialLoading(true);
    await Promise.all([
      loadUserCredits(),
      loadSkills()
    ]);
    setInitialLoading(false);
  };

  const loadUserCredits = async () => {
    const { data, error } = await getUserCredits();
    if (!error && data !== null) {
      setUserCredits(data);
    } else {
      setUserCredits(0);
    }
  };

  const loadSkills = async () => {
    const [userSkillsRes, allSkillsRes] = await Promise.all([
      getUserSkills(),
      getAllSkills()
    ]);

    if (userSkillsRes.data) {
      console.log('✅ User skills loaded:', userSkillsRes.data.length);
      setUserSkills(userSkillsRes.data);
    }

    if (allSkillsRes.data) {
      console.log('✅ All skills loaded:', allSkillsRes.data.length);
      setAllSkills(allSkillsRes.data);
      
      // Extract unique categories
      const uniqueCategories = [...new Set(allSkillsRes.data.map(skill => skill.category))].sort();
      setCategories(uniqueCategories);
      
      // Set first category as default
      if (uniqueCategories.length > 0 && !category) {
        setCategory(uniqueCategories[0]);
      }
    } else {
      console.log('❌ No skills loaded');
    }
  };

  const calculateCredits = (time) => {
    const timeMap = {
      '1 hour': 1,
      '2 hours': 2,
      '3 hours': 3,
      '4 hours': 4,
      '5+ hours': 5,
    };
    return timeMap[time] || 2;
  };

  const handleOpenModal = () => {
    if (allSkills.length === 0) {
      Alert.alert('No Skills', 'Please wait for skills to load or add skills in Manage Skills.');
      return;
    }
    setShowSkillPicker(true);
  };

  const handleSelectSkill = (skill) => {
    setSkillTitle(skill.name);
    setCategory(skill.category);
    setShowSkillPicker(false);
    setSearchQuery("");
  };

  const handleSubmit = async () => {
    if (!skillTitle.trim() || !description.trim() || !category) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const potentialEarnings = calculateCredits(timeAvailable);

    Alert.alert(
      'Confirm Offer',
      `You'll earn ${potentialEarnings} U-Points when this service is completed.\n\nYou currently have ${userCredits} U-Points.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Post Offer',
          onPress: async () => {
            setLoading(true);

            const { data, error } = await createOffer({
              skillTitle: skillTitle.trim(),
              description: description.trim(),
              timeAvailable,
              category,
            });

            setLoading(false);

            if (error) {
              Alert.alert('Error', 'Failed to create offer. Please try again.');
            } else {
              Alert.alert(
                'Success',
                'Your offer has been posted! You\'ll earn credits when someone accepts and you complete the service.',
                [
                  {
                    text: 'OK',
                    onPress: () => {
                      setSkillTitle('');
                      setDescription('');
                      setTimeAvailable('1 hour');
                      router.push('/(tabs)/browse');
                    }
                  }
                ]
              );
            }
          }
        }
      ]
    );
  };

  const potentialEarnings = calculateCredits(timeAvailable);

  // Filter skills based on search
  const filteredSkills = searchQuery.trim()
    ? allSkills.filter(skill => 
        skill.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : allSkills;

  // Group skills by whether user has them
  const mySkills = userSkills
    .map(us => us.skills)
    .filter(skill => skill && skill.id);
  
  const mySkillIds = mySkills.map(s => s.id);
  
  const otherSkills = filteredSkills.filter(skill => 
    !mySkillIds.includes(skill.id)
  );

  if (initialLoading) {
    return (
      <SafeAreaView style={offerStyles.container}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#FFC107" />
          <Text style={{ color: '#A9A9A9', marginTop: 10 }}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={offerStyles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#19191D" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={offerStyles.formContainer}>
          {/* Credit Balance Display */}
          <View style={offerStyles.creditsBanner}>
            <Text style={offerStyles.creditsBannerLabel}>Your Balance:</Text>
            <Text style={offerStyles.creditsBannerValue}>{userCredits} U-Points</Text>
          </View>

          {/* Potential Earnings Display */}
          <View style={offerStyles.earningsBanner}>
            <Text style={offerStyles.earningsIcon}>💰</Text>
            <View style={{ flex: 1 }}>
              <Text style={offerStyles.earningsLabel}>Potential Earnings:</Text>
              <Text style={offerStyles.earningsValue}>+{potentialEarnings} U-Points</Text>
            </View>
          </View>

          {/* Skill Title - Now with Picker */}
          <View style={offerStyles.inputGroup}>
            <Text style={offerStyles.label}>Skill Title</Text>
            <TouchableOpacity
              style={[offerStyles.input, { justifyContent: 'center' }]}
              onPress={handleOpenModal}
              disabled={loading || initialLoading}
            >
              <Text style={{ color: skillTitle ? '#FFFFFF' : '#A9A9A9', fontSize: 15 }}>
                {skillTitle || 'Select a skill...'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Category - Now Dynamic */}
          <View style={offerStyles.inputGroup}>
            <Text style={offerStyles.label}>Category</Text>
            <View style={offerStyles.pickerContainer}>
              <Picker
                selectedValue={category}
                onValueChange={(value) => setCategory(value)}
                style={offerStyles.picker}
                dropdownIconColor="#FFFFFF"
                enabled={!loading && categories.length > 0}
              >
                {categories.map((cat) => (
                  <Picker.Item key={cat} label={cat} value={cat} />
                ))}
              </Picker>
            </View>
          </View>

          {/* Description */}
          <View style={offerStyles.inputGroup}>
            <Text style={offerStyles.label}>Description</Text>
            <TextInput
              style={[offerStyles.input, offerStyles.textArea]}
              placeholder="Describe what you can offer..."
              placeholderTextColor="#A9A9A9"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              editable={!loading}
            />
          </View>

          {/* Time Available */}
          <View style={offerStyles.inputGroup}>
            <Text style={offerStyles.label}>Time Available</Text>
            <View style={offerStyles.pickerContainer}>
              <Picker
                selectedValue={timeAvailable}
                onValueChange={(value) => setTimeAvailable(value)}
                style={offerStyles.picker}
                dropdownIconColor="#FFFFFF"
                enabled={!loading}
              >
                <Picker.Item label="1 hour" value="1 hour" />
                <Picker.Item label="2 hours" value="2 hours" />
                <Picker.Item label="3 hours" value="3 hours" />
                <Picker.Item label="4 hours" value="4 hours" />
                <Picker.Item label="5+ hours" value="5+ hours" />
              </Picker>
            </View>
          </View>

          {/* Preview */}
          <View style={offerStyles.previewContainer}>
            <Text style={offerStyles.previewLabel}>Preview</Text>
            <View style={offerStyles.previewCard}>
              <Text style={offerStyles.previewTitle}>
                {skillTitle || "Select a skill"}
              </Text>
              <Text style={offerStyles.previewSubtitle}>
                {category || "Category"} • {timeAvailable} • {potentialEarnings} U-Points
              </Text>
            </View>
          </View>

          {/* Info Box */}
          <View style={offerStyles.infoBox}>
            <Text style={offerStyles.infoIcon}>💡</Text>
            <Text style={offerStyles.infoText}>
              You'll receive {potentialEarnings} U-Points when you complete the service. No credits required to post offers!
            </Text>
          </View>

          {/* Post Offer Button */}
          <TouchableOpacity 
            style={[offerStyles.submitButton, loading && offerStyles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#19191D" />
            ) : (
              <Text style={offerStyles.submitButtonText}>Post Offer</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Skill Picker Modal */}
      <Modal
        visible={showSkillPicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowSkillPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Your Skill</Text>
              <TouchableOpacity onPress={() => setShowSkillPicker(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.searchInput}
              placeholder="Search skills..."
              placeholderTextColor="#A9A9A9"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />

            <ScrollView style={styles.skillsList} showsVerticalScrollIndicator={false}>
              {mySkills.length > 0 && (
                <View>
                  <Text style={styles.sectionTitle}>Your Skills ({mySkills.length})</Text>
                  {mySkills.map((skill) => (
                    <TouchableOpacity
                      key={`my-${skill.id}`}
                      style={styles.skillOption}
                      onPress={() => handleSelectSkill(skill)}
                    >
                      <View>
                        <Text style={styles.skillName}>{skill.name}</Text>
                        <Text style={styles.skillCategory}>{skill.category}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {otherSkills.length > 0 && (
                <View style={{ marginTop: mySkills.length > 0 ? 16 : 0 }}>
                  <Text style={styles.sectionTitle}>
                    {mySkills.length > 0 ? `Other Skills (${otherSkills.length})` : `All Skills (${otherSkills.length})`}
                  </Text>
                  {otherSkills.map((skill) => (
                    <TouchableOpacity
                      key={`other-${skill.id}`}
                      style={styles.skillOption}
                      onPress={() => handleSelectSkill(skill)}
                    >
                      <View>
                        <Text style={styles.skillName}>{skill.name}</Text>
                        <Text style={styles.skillCategory}>{skill.category}</Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {filteredSkills.length === 0 && allSkills.length > 0 && (
                <Text style={styles.emptyText}>No skills match your search</Text>
              )}

              {allSkills.length === 0 && (
                <Text style={styles.emptyText}>No skills available.</Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#2A2A2E',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '85%',
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#3a3a3a',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFC107',
  },
  modalClose: {
    fontSize: 24,
    color: '#A9A9A9',
  },
  searchInput: {
    backgroundColor: '#1c1c1e',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 20,
    marginVertical: 16,
    color: '#FFFFFF',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#3a3a3a',
  },
  skillsList: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
    minHeight: 300,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFC107',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 16,
    marginBottom: 12,
  },
  skillOption: {
    backgroundColor: '#1c1c1e',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#3a3a3a',
  },
  skillName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  skillCategory: {
    fontSize: 13,
    color: '#A9A9A9',
  },
  emptyText: {
    textAlign: 'center',
    color: '#A9A9A9',
    fontSize: 14,
    marginTop: 20,
  },
});