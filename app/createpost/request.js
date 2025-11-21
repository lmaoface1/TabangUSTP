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
import postStyles from "../../styles/requestStyles";
import { createRequest } from "../../services/requestService";

export default function Request() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [timeNeeded, setTimeNeeded] = useState("1 hour");
  const [category, setCategory] = useState("Academic");

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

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
        'Your request has been posted!',
        [
          {
            text: 'OK',
            onPress: () => {
              // Clear form
              setTitle('');
              setDescription('');
              setTimeNeeded('1 hour');
              setCategory('Academic');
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
    <SafeAreaView style={postStyles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={postStyles.formContainer}>
          {/* Title */}
          <View style={postStyles.inputGroup}>
            <Text style={postStyles.label}>Title</Text>
            <TextInput
              style={postStyles.input}
              placeholder="e.g., Math Tutoring"
              placeholderTextColor="#A9A9A9"
              value={title}
              onChangeText={setTitle}
              editable={!loading}
            />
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

          {/* Category */}
          <View style={postStyles.inputGroup}>
            <Text style={postStyles.label}>Category</Text>
            <View style={postStyles.pickerContainer}>
              <Picker
                selectedValue={category}
                onValueChange={(value) => setCategory(value)}
                style={postStyles.picker}
                dropdownIconColor="#19191D"
                enabled={!loading}
              >
                <Picker.Item label="Academic" value="Academic" />
                <Picker.Item label="Creative" value="Creative" />
                <Picker.Item label="Technical" value="Technical" />
                <Picker.Item label="Professional" value="Professional" />
                <Picker.Item label="Personal" value="Personal" />
              </Picker>
            </View>
          </View>

          {/* Preview */}
          <View style={postStyles.previewContainer}>
            <Text style={postStyles.previewLabel}>Preview</Text>
            <View style={postStyles.previewCard}>
              <Text style={postStyles.previewTitle}>
                {title || "Math Tutoring"}
              </Text>
              <Text style={postStyles.previewSubtitle}>
                {category} • {timeNeeded} • {calculateCredits(timeNeeded)} credits
              </Text>
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity 
            style={[postStyles.submitButton, loading && postStyles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#19191D" />
            ) : (
              <Text style={postStyles.submitButtonText}>Submit Request</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}