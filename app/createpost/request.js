import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import postStyles from "../../styles/requestStyles";

export default function request() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [timeNeeded, setTimeNeeded] = useState("1 hour");
  const [category, setCategory] = useState("Academic");

  return (
    <SafeAreaView style={postStyles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={postStyles.header}>
          <Text style={postStyles.headerTitle}>Post a Request</Text>
        </View>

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
                {category} • {timeNeeded}
              </Text>
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity style={postStyles.submitButton}>
            <Text style={postStyles.submitButtonText}>Submit Request</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}