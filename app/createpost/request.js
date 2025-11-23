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
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useRouter } from "expo-router";
import postStyles from "../../styles/requestStyles";
import { createRequest } from "../../services/requestService";
import { getUserCredits } from "../../services/profileService";

export default function Request() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [userCredits, setUserCredits] = useState(0);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [timeNeeded, setTimeNeeded] = useState("1 hour");
  const [category, setCategory] = useState("Academic");

  useEffect(() => {
    loadUserCredits();
  }, []);

  const loadUserCredits = async () => {
    const { data, error } = await getUserCredits();
    if (!error && data !== null) {
      setUserCredits(data);
    } else {
      setUserCredits(0);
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

  const requiredCredits = calculateCredits(timeNeeded);
  const hasEnoughCredits = userCredits >= requiredCredits;

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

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
                      setCategory('Academic');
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
                {category} • {timeNeeded} • {requiredCredits} U-Points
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
    </SafeAreaView>
  );
}