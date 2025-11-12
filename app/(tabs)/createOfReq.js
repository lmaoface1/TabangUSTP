import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useColorScheme,
  SafeAreaView,
} from "react-native";

/**
 * Simple quick-choice popup for "Post a Request" or "Offer your Skills".
 * Usage:
 *  - Render this component (as overlay or screen).
 *  - Provide onSelect(choice) where choice is "request" or "offer".
 *  - Provide onClose() to dismiss.
 */
export default function CreateOfReq({
  onClose = () => {},
  onSelect = () => {},
}) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  const colors = {
    background: isDark ? "#0b0f14" : "#ffffff",
    panel: isDark ? "#17191c" : "#fff",
    text: isDark ? "#F5E6C8" : "#0f1720",
    muted: isDark ? "#9aa4b2" : "#6b7280",
    accent: isDark ? "#FFB400" : "#FFB400",
    overlay: isDark ? "rgba(0,0,0,0.45)" : "rgba(0,0,0,0.35)",
  };

  return (
    <SafeAreaView style={[styles.overlay, { backgroundColor: colors.overlay }]}>
      <View style={[styles.panel, { backgroundColor: colors.panel }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.backBtn}>
            <Text style={[styles.backText, { color: colors.text }]}>←</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>Create</Text>
          <View style={{ width: 36 }} />
        </View>

        <Text style={[styles.subtitle, { color: colors.muted }]}>
          Choose an action
        </Text>

        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: colors.accent }]}
          onPress={() => {
            onSelect("request");
          }}
        >
          <Text style={styles.actionText}>Post a Request</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionBtn,
            { backgroundColor: isDark ? "#2b2f32" : "#f2f2f2" },
          ]}
          onPress={() => {
            onSelect("offer");
          }}
        >
          <Text
            style={[
              styles.actionTextAlt,
              { color: isDark ? "#fff" : "#0f1720" },
            ]}
          >
            Offer your Skills
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
          <Text style={[styles.cancelText, { color: colors.muted }]}>
            Cancel
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  panel: {
    width: "86%",
    borderRadius: 12,
    padding: 18,
    alignItems: "center",
    elevation: 10,
  },
  header: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  backBtn: {
    width: 36,
    alignItems: "flex-start",
  },
  backText: { fontSize: 20 },
  title: { fontSize: 18, fontWeight: "700" },
  subtitle: {
    alignSelf: "flex-start",
    marginTop: 6,
    marginBottom: 12,
    fontSize: 13,
  },

  actionBtn: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginVertical: 8,
  },
  actionText: { color: "#111", fontWeight: "700", fontSize: 16 },
  actionTextAlt: { fontWeight: "700", fontSize: 16 },

  cancelBtn: { marginTop: 6 },
  cancelText: { fontSize: 14 },
});
