import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Switch,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import offerStyles from "../../styles/offerStyles";

export default function offer() {
  const [skillTitle, setSkillTitle] = useState("");
  const [description, setDescription] = useState("");
  const [timeAvailable, setTimeAvailable] = useState("1 hour");
  const [category, setCategory] = useState("Creative");
  const [availableNow, setAvailableNow] = useState(false);

  return (
    <SafeAreaView style={offerStyles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#19191D" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={offerStyles.header}>
          <Text style={offerStyles.headerTitle}>Offer Your Skills</Text>
        </View>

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
              >
                <Picker.Item label="Creative" value="Creative" />
                <Picker.Item label="Academic" value="Academic" />
                <Picker.Item label="Technical" value="Technical" />
                <Picker.Item label="Professional" value="Professional" />
                <Picker.Item label="Personal" value="Personal" />
              </Picker>
            </View>
          </View>

          {/* Available Now Toggle */}
          <View style={offerStyles.toggleContainer}>
            <Text style={offerStyles.toggleLabel}>Available Now</Text>
            <Switch
              value={availableNow}
              onValueChange={setAvailableNow}
              trackColor={{ false: "#3A3A3E", true: "#FFD966" }}
              thumbColor={availableNow ? "#FFC107" : "#A9A9A9"}
              ios_backgroundColor="#3A3A3E"
            />
          </View>

          {/* Post Offer Button */}
          <TouchableOpacity style={offerStyles.submitButton}>
            <Text style={offerStyles.submitButtonText}>Post Offer</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}