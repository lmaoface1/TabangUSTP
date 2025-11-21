import React, { useState } from "react";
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
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useRouter } from "expo-router";
import offerStyles from "../../styles/offerStyles";
import { createOffer } from "../../services/offerService";

export default function Offer() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [skillTitle, setSkillTitle] = useState("");
  const [description, setDescription] = useState("");
  const [timeAvailable, setTimeAvailable] = useState("1 hour");
  const [category, setCategory] = useState("Creative");

  const handleSubmit = async () => {
    if (!skillTitle.trim() || !description.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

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
        'Your offer has been posted!',
        [
          {
            text: 'OK',
            onPress: () => {
              // Clear form
              setSkillTitle('');
              setDescription('');
              setTimeAvailable('1 hour');
              setCategory('Creative');
              // Navigate to browse
              router.push('/(tabs)/browse');
            }
          }
        ]
      );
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

  return (
    <SafeAreaView style={offerStyles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#19191D" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={offerStyles.formContainer}>
          {/* Skill Title */}
          <View style={offerStyles.inputGroup}>
            <Text style={offerStyles.label}>Skill Title</Text>
            <TextInput
              style={offerStyles.input}
              placeholder="e.g., Graphic Design"
              placeholderTextColor="#A9A9A9"
              value={skillTitle}
              onChangeText={setSkillTitle}
              editable={!loading}
            />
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

          {/* Category */}
          <View style={offerStyles.inputGroup}>
            <Text style={offerStyles.label}>Category</Text>
            <View style={offerStyles.pickerContainer}>
              <Picker
                selectedValue={category}
                onValueChange={(value) => setCategory(value)}
                style={offerStyles.picker}
                dropdownIconColor="#FFFFFF"
                enabled={!loading}
              >
                <Picker.Item label="Creative" value="Creative" />
                <Picker.Item label="Academic" value="Academic" />
                <Picker.Item label="Technical" value="Technical" />
                <Picker.Item label="Professional" value="Professional" />
                <Picker.Item label="Personal" value="Personal" />
              </Picker>
            </View>
          </View>

          {/* Preview */}
          <View style={offerStyles.previewContainer}>
            <Text style={offerStyles.previewLabel}>Preview</Text>
            <View style={offerStyles.previewCard}>
              <Text style={offerStyles.previewTitle}>
                {skillTitle || "Graphic Design"}
              </Text>
              <Text style={offerStyles.previewSubtitle}>
                {category} • {timeAvailable} • {calculateCredits(timeAvailable)} credits
              </Text>
            </View>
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
    </SafeAreaView>
  );
}