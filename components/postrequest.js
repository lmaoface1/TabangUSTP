"use client"

import React, { useState } from "react"
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  useColorScheme,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  SafeAreaView,
} from "react-native"

export default function PostRequest({ visible = true, onClose = () => {} }) {
  if (!visible) return null

  const scheme = useColorScheme()

  // copied color format (local, no import)
  const DARK_PALETTE = {
    background: "#0b0f14",
    card: "#17191c",
    headerText: "#F5E6C8",
    muted: "#9aa4b2",
    accent: "#FFB400",
    danger: "#ef4444",
    success: "#10B981",
    pending: "#FF9800",
    border: "#22262a",
    progressTrack: "#0b202f",
    overlay: "rgba(2,6,23,0.6)",
    shadow: "rgba(0,0,0,0.36)",
  }

  const LIGHT_PALETTE = {
    background: "#f7f8fb",
    card: "#ffffff",
    headerText: "#0f1720",
    muted: "#6b7280",
    accent: "#0b78ff",
    danger: "#ef4444",
    success: "#10B981",
    pending: "#FF9800",
    border: "#eef1f6",
    progressTrack: "#e6eefc",
    overlay: "rgba(0,0,0,0.35)",
    shadowLight: "rgba(2,6,23,0.06)",
  }

  const colors = scheme === "dark" ? DARK_PALETTE : LIGHT_PALETTE
  const styles = createStyles(colors)

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [timeNeeded, setTimeNeeded] = useState("")
  const [category, setCategory] = useState("")

  const submit = () => {
    console.log({ title, description, timeNeeded, category })
    Alert.alert("Submitted", "Your request has been submitted.")
    if (typeof onClose === "function") onClose()
  }

  return (
    <SafeAreaView style={styles.overlay}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={[styles.backdrop, { backgroundColor: colors.overlay }]} />
      </TouchableWithoutFeedback>

      <KeyboardAvoidingView
        style={styles.modalWrapper}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={[styles.modal, { backgroundColor: colors.background }]}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.backBtn}>
              <Text style={[styles.backIcon, { color: colors.headerText }]}>←</Text>
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: colors.headerText }]}>Post a Request</Text>
            <View style={{ width: 40 }} />
          </View>

          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <View style={styles.field}>
              <Text style={[styles.label, { color: colors.headerText }]}>Title</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g., Math Tutoring"
                placeholderTextColor={colors.muted}
                style={[styles.input, { backgroundColor: colors.card, color: colors.headerText }]}
              />
            </View>

            <View style={styles.field}>
              <Text style={[styles.label, { color: colors.headerText }]}>Description</Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Describe what you need help with..."
                placeholderTextColor={colors.muted}
                multiline
                numberOfLines={6}
                style={[styles.textarea, { backgroundColor: colors.card, color: colors.headerText }]}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.field, { flex: 1, marginRight: 8 }]}>
                <Text style={[styles.label, { color: colors.headerText }]}>Time Needed</Text>
                <TextInput
                  value={timeNeeded}
                  onChangeText={setTimeNeeded}
                  placeholder="e.g., 1 hour"
                  placeholderTextColor={colors.muted}
                  style={[styles.input, { backgroundColor: colors.card, color: colors.headerText }]}
                />
              </View>

              <View style={[styles.field, { flex: 1, marginLeft: 8 }]}>
                <Text style={[styles.label, { color: colors.headerText }]}>Category</Text>
                <TextInput
                  value={category}
                  onChangeText={setCategory}
                  placeholder="e.g., Academic"
                  placeholderTextColor={colors.muted}
                  style={[styles.input, { backgroundColor: colors.card, color: colors.headerText }]}
                />
              </View>
            </View>

            <View style={{ height: 18 }} />
            <TouchableOpacity
              style={[styles.submitBtn, { backgroundColor: colors.accent }]}
              onPress={submit}
            >
              <Text style={styles.submitText}>Submit Request</Text>
            </TouchableOpacity>

            <View style={{ height: 48 }} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

function createStyles(colors) {
  const c = colors || {
    background: "#ffffff",
    card: "#f2f2f2",
    headerText: "#0f1720",
    muted: "#6b7280",
    accent: "#FFB400",
  }

  return StyleSheet.create({
    overlay: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0, zIndex: 999 },
    backdrop: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },
    modalWrapper: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 16 },
    modal: {
      width: "100%",
      maxWidth: 560,
      borderRadius: 14,
      overflow: "hidden",
      elevation: 10,
      maxHeight: "86%",
    },
    header: {
      height: 64,
      paddingHorizontal: 16,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      borderBottomWidth: 0,
    },
    backBtn: { width: 40, justifyContent: "center", alignItems: "flex-start" },
    backIcon: { fontSize: 20 },
    headerTitle: { fontSize: 18, fontWeight: "700" },

    content: { padding: 16, paddingBottom: 32 },
    field: { marginBottom: 14 },
    label: { fontSize: 13, marginBottom: 8 },
    input: {
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 15,
      borderWidth: 1,
      borderColor: "rgba(0,0,0,0.06)",
    },
    textarea: {
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 12,
      fontSize: 15,
      textAlignVertical: "top",
      minHeight: 120,
      borderWidth: 1,
      borderColor: "rgba(0,0,0,0.06)",
    },
    row: { flexDirection: "row", alignItems: "flex-start" },

    submitBtn: {
      height: 48,
      borderRadius: 12,
      justifyContent: "center",
      alignItems: "center",
      marginTop: 8,
    },
    submitText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  })
}