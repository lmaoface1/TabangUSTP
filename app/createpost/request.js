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
import postStyles from "../../styles/requestStyles";
import { createRequest } from "../../services/requestService";
import { getUserCredits, getAllSkills } from "../../services/profileService";

export default function Request() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [userCredits, setUserCredits] = useState(0);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [timeNeeded, setTimeNeeded] = useState("1 hour");
  const [category, setCategory] = useState("");
  
  // Skills data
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
    const { data, error } = await getAllSkills();
    
    if (!error && data) {
      setAllSkills(data);
      
      // Extract unique categories
      const uniqueCategories = [...new Set(data.map(skill => skill.category))].sort();
      setCategories(uniqueCategories);
      
      // Set first category as default
      if (uniqueCategories.length > 0 && !category) {
        setCategory(uniqueCategories[0]);
      }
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
      Alert.alert('No Skills', 'Please wait for skills to load.');
      return;
    }
    setShowSkillPicker(true);
  };

  const handleSelectSkill = (skill) => {
    setTitle(skill.name);
    setCategory(skill.category);
    setShowSkillPicker(false);
    setSearchQuery("");
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim() || !category) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const requiredCredits = calculateCredits(timeNeeded);

    // Re-check credits before submitting
    const { data: currentCredits } = await getUserCredits();
    const actualCredits = currentCredits || 0;

    if (actualCredits < requiredCredits) {
      Alert.alert(
        'Insufficient Credits',
        `You need ${requiredCredits} U-Points to post this request, but you only have ${actualCredits} U-Points.\n\nEarn more credits by completing services for others!`,
        [{ text: 'OK' }]
      );
      setUserCredits(actualCredits);
      return;
    }

    Alert.alert(
      'Confirm Request',
      `This request will require ${requiredCredits} U-Points. You currently have ${actualCredits} U-Points.\n\nNote: Credits will only be transferred when the service is completed.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Post Request',
          onPress: async () => {
            setLoading(true);

            const { data, error } = await createRequest({
              title: title.trim(),
              description: description.trim(),
              timeNeeded,
              category,
            });

            setLoading(false);

            if (error) {
              Alert.alert('Error', 'Failed to create request. Please try again.');
            } else {
              Alert.alert(
                'Success',
                'Your request has been posted! Users can now see it and offer their help.',
                [
                  {
                    text: 'OK',
                    onPress: () => {
                      setTitle('');
                      setDescription('');
                      setTimeNeeded('1 hour');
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

  const requiredCredits = calculateCredits(timeNeeded);
  const hasEnoughCredits = userCredits >= requiredCredits;

  // Filter skills based on search and group by category
  const filteredSkills = searchQuery.trim()
    ? allSkills.filter(skill => 
        skill.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : allSkills;

  // Group skills by category
  const groupedSkills = filteredSkills.reduce((acc, skill) => {
    const cat = skill.category || 'Other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {});

  if (initialLoading) {
    return (
      <SafeAreaView style={postStyles.container}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#FFC107" />
          <Text style={{ color: '#A9A9A9', marginTop: 10 }}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={postStyles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={postStyles.formContainer}>
          {/* Credit Balance Display */}
          <View style={postStyles.creditsBanner}>
            <Text style={postStyles.creditsBannerLabel}>Your Balance:</Text>
            <Text style={postStyles.creditsBannerValue}>{userCredits} U-Points</Text>
          </View>

          {/* Title - Now with Skill Picker */}
          <View style={postStyles.inputGroup}>
            <Text style={postStyles.label}>What do you need help with?</Text>
            <TouchableOpacity
              style={[postStyles.input, { justifyContent: 'center' }]}
              onPress={handleOpenModal}
              disabled={loading || initialLoading}
            >
              <Text style={{ color: title ? '#FFFFFF' : '#A9A9A9', fontSize: 15 }}>
                {title || 'Select a skill...'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Category - Now Dynamic */}
          <View style={postStyles.inputGroup}>
            <Text style={postStyles.label}>Category</Text>
            <View style={postStyles.pickerContainer}>
              <Picker
                selectedValue={category}
                onValueChange={(value) => setCategory(value)}
                style={postStyles.picker}
                dropdownIconColor="#19191D"
                enabled={!loading && categories.length > 0}
              >
                {categories.map((cat) => (
                  <Picker.Item key={cat} label={cat} value={cat} />
                ))}
              </Picker>
            </View>
          </View>

          {/* Description */}
          <View style={postStyles.inputGroup}>
            <Text style={postStyles.label}>Description</Text>
            <TextInput
              style={[postStyles.input, postStyles.textArea]}
              placeholder="Describe what you need help with..."
              placeholderTextColor="#A9A9A9"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              editable={!loading}
            />
          </View>

          {/* Time Needed */}
          <View style={postStyles.inputGroup}>
            <Text style={postStyles.label}>Time Needed</Text>
            <View style={postStyles.pickerContainer}>
              <Picker
                selectedValue={timeNeeded}
                onValueChange={(value) => setTimeNeeded(value)}
                style={postStyles.picker}
                dropdownIconColor="#19191D"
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
          <View style={postStyles.previewContainer}>
            <Text style={postStyles.previewLabel}>Preview</Text>
            <View style={postStyles.previewCard}>
              <Text style={postStyles.previewTitle}>
                {title || "Select a skill"}
              </Text>
              <Text style={postStyles.previewSubtitle}>
                {category || "Category"} • {timeNeeded} • {requiredCredits} U-Points
              </Text>
            </View>
          </View>

          {/* Credit Warning */}
          {!hasEnoughCredits && (
            <View style={postStyles.warningBox}>
              <Text style={postStyles.warningIcon}>⚠️</Text>
              <View style={{ flex: 1 }}>
                <Text style={postStyles.warningText}>
                  Insufficient Credits
                </Text>
                <Text style={postStyles.warningSubtext}>
                  You need {requiredCredits} U-Points but have {userCredits}. Earn more by completing services!
                </Text>
              </View>
            </View>
          )}

          {/* Credit Info */}
          <View style={postStyles.infoBox}>
            <Text style={postStyles.infoIcon}>💡</Text>
            <Text style={postStyles.infoText}>
              Credits will be transferred only when the service is completed. If cancelled, no credits are deducted.
            </Text>
          </View>

          {/* Submit Button */}
          <TouchableOpacity 
            style={[
              postStyles.submitButton, 
              (loading || !hasEnoughCredits) && postStyles.submitButtonDisabled
            ]}
            onPress={handleSubmit}
            disabled={loading || !hasEnoughCredits}
          >
            {loading ? (
              <ActivityIndicator color="#19191D" />
            ) : (
              <Text style={postStyles.submitButtonText}>
                {hasEnoughCredits ? 'Submit Request' : 'Insufficient Credits'}
              </Text>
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
              <Text style={styles.modalTitle}>What do you need?</Text>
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
              {Object.keys(groupedSkills).sort().map((cat) => (
                <View key={cat}>
                  <Text style={styles.sectionTitle}>{cat} ({groupedSkills[cat].length})</Text>
                  {groupedSkills[cat].map((skill) => (
                    <TouchableOpacity
                      key={skill.id}
                      style={styles.skillOption}
                      onPress={() => handleSelectSkill(skill)}
                    >
                      <Text style={styles.skillName}>{skill.name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ))}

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
  },
  emptyText: {
    textAlign: 'center',
    color: '#A9A9A9',
    fontSize: 14,
    marginTop: 20,
  },
});