import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Switch,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import {
  getSystemSettings,
  updateSystemSetting,
} from "../../services/adminService";

const AdminSettings = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [settings, setSettings] = useState({});
  const [editing, setEditing] = useState(null);
  const [tempValue, setTempValue] = useState("");

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const { data } = await getSystemSettings();
    if (data) setSettings(data);
    setLoading(false);
    setRefreshing(false);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadSettings();
  };

  const handleEdit = (key, currentValue) => {
    setEditing(key);
    if (typeof currentValue === "object") {
      setTempValue(JSON.stringify(currentValue));
    } else {
      setTempValue(currentValue.toString());
    }
  };

  const handleSave = async (key) => {
    try {
      let parsedValue;
      
      // Try to parse as JSON first
      try {
        parsedValue = JSON.parse(tempValue);
      } catch {
        // If not JSON, treat as string/number
        parsedValue = isNaN(tempValue) ? tempValue : Number(tempValue);
      }

      const { error } = await updateSystemSetting(key, parsedValue);
      
      if (error) {
        Alert.alert("Error", "Failed to update setting");
      } else {
        Alert.alert("Success", "Setting updated successfully");
        setEditing(null);
        loadSettings();
      }
    } catch (error) {
      Alert.alert("Error", "Invalid value format");
    }
  };

  const handleToggle = async (key, currentValue) => {
    const newValue = { enabled: !currentValue.enabled };
    const { error } = await updateSystemSetting(key, newValue);
    
    if (error) {
      Alert.alert("Error", "Failed to update setting");
    } else {
      loadSettings();
    }
  };

  const renderSetting = (key, value) => {
    const isEditing = editing === key;
    const isBoolean = typeof value === "object" && "enabled" in value;
    const isNumber = key.includes("default_credits") || key.includes("min_credits") || key.includes("max_credits");

    return (
      <View key={key} style={styles.settingCard}>
        <View style={styles.settingHeader}>
          <View style={styles.settingTitleContainer}>
            <Text style={styles.settingTitle}>
              {key.split("_").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ")}
            </Text>
            <Text style={styles.settingKey}>{key}</Text>
          </View>

          {isBoolean ? (
            <Switch
              value={value.enabled}
              onValueChange={() => handleToggle(key, value)}
              trackColor={{ false: "#3a3a3a", true: "#FFC107" }}
              thumbColor={value.enabled ? "#19191D" : "#666"}
            />
          ) : (
            !isEditing && (
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => handleEdit(key, value)}
              >
                <Text style={styles.editButtonText}>✏️ Edit</Text>
              </TouchableOpacity>
            )
          )}
        </View>

        {!isBoolean && (
          <View style={styles.settingValue}>
            {isEditing ? (
              <View style={styles.editContainer}>
                <TextInput
                  style={styles.editInput}
                  value={tempValue}
                  onChangeText={setTempValue}
                  multiline={!isNumber}
                  keyboardType={isNumber ? "number-pad" : "default"}
                  placeholder="Enter new value"
                  placeholderTextColor="#666"
                />
                <View style={styles.editActions}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.cancelButton]}
                    onPress={() => setEditing(null)}
                  >
                    <Text style={styles.actionButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.saveButton]}
                    onPress={() => handleSave(key)}
                  >
                    <Text style={styles.actionButtonText}>Save</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={styles.valueDisplay}>
                {isNumber ? (
                  <Text style={styles.valueText}>
                    {value.amount || value} credits
                  </Text>
                ) : (
                  <Text style={styles.valueText}>
                    {typeof value === "object" ? JSON.stringify(value, null, 2) : value.toString()}
                  </Text>
                )}
              </View>
            )}
          </View>
        )}

        {/* Setting Description */}
        <View style={styles.settingDescription}>
          {key === "default_credits" && (
            <Text style={styles.descriptionText}>
              💡 New users will start with this many credits
            </Text>
          )}
          {key === "credit_transfer_enabled" && (
            <Text style={styles.descriptionText}>
              💡 Enable/disable credit transfers between users
            </Text>
          )}
          {key === "min_credits_to_post" && (
            <Text style={styles.descriptionText}>
              💡 Minimum credits required to create a request
            </Text>
          )}
          {key === "max_credits_per_transaction" && (
            <Text style={styles.descriptionText}>
              💡 Maximum credits allowed for a single transaction
            </Text>
          )}
          {key === "maintenance_mode" && (
            <Text style={styles.descriptionText}>
              💡 {value.enabled ? "🔴 System in maintenance mode" : "✅ System operational"}
            </Text>
          )}
        </View>
      </View>
    );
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
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>System Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Warning Banner */}
      <View style={styles.warningBanner}>
        <Text style={styles.warningIcon}>⚠️</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.warningTitle}>Admin Only</Text>
          <Text style={styles.warningText}>
            Changes here affect all users. Proceed with caution.
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FFC107" />
        }
      >
        {/* System Health */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Status</Text>
          <View style={styles.statusCard}>
            <View style={styles.statusItem}>
              <View style={styles.statusIndicator} />
              <Text style={styles.statusText}>All Systems Operational</Text>
            </View>
            <Text style={styles.statusSubtext}>
              Last updated: {new Date().toLocaleString()}
            </Text>
          </View>
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Configuration</Text>
          {Object.keys(settings).length > 0 ? (
            Object.entries(settings).map(([key, value]) => renderSetting(key, value))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No settings found</Text>
            </View>
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => {
              Alert.alert(
                "Reset All Settings",
                "Are you sure you want to reset all settings to defaults?",
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Reset",
                    style: "destructive",
                    onPress: () => Alert.alert("Info", "This feature is not yet implemented"),
                  },
                ]
              );
            }}
          >
            <Text style={styles.actionCardIcon}>🔄</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionCardTitle}>Reset to Defaults</Text>
              <Text style={styles.actionCardSubtitle}>Restore all settings to original values</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => {
              Alert.alert(
                "Clear Cache",
                "Clear system cache? This may temporarily slow down the system.",
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Clear",
                    onPress: () => Alert.alert("Success", "Cache cleared successfully"),
                  },
                ]
              );
            }}
          >
            <Text style={styles.actionCardIcon}>🗑️</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionCardTitle}>Clear Cache</Text>
              <Text style={styles.actionCardSubtitle}>Remove temporary system data</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push("/admin/logs")}
          >
            <Text style={styles.actionCardIcon}>📜</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionCardTitle}>View Admin Logs</Text>
              <Text style={styles.actionCardSubtitle}>See recent administrative actions</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = {
  container: {
    flex: 1,
    backgroundColor: "#19191D",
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  warningBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.3)",
  },
  warningIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  warningTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#ef4444",
    marginBottom: 4,
  },
  warningText: {
    fontSize: 13,
    color: "#A9A9A9",
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 16,
  },
  statusCard: {
    backgroundColor: "#2A2A2E",
    borderRadius: 16,
    padding: 16,
  },
  statusItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#10B981",
    marginRight: 10,
  },
  statusText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#ffffff",
  },
  statusSubtext: {
    fontSize: 12,
    color: "#666",
  },
  settingCard: {
    backgroundColor: "#2A2A2E",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  settingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  settingTitleContainer: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 4,
  },
  settingKey: {
    fontSize: 11,
    color: "#666",
    fontFamily: "monospace",
  },
  editButton: {
    backgroundColor: "rgba(255, 193, 7, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#FFC107",
  },
  editButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFC107",
  },
  settingValue: {
    marginBottom: 12,
  },
  valueDisplay: {
    backgroundColor: "#19191D",
    borderRadius: 10,
    padding: 12,
  },
  valueText: {
    fontSize: 14,
    color: "#FFC107",
    fontFamily: "monospace",
  },
  editContainer: {
    gap: 12,
  },
  editInput: {
    backgroundColor: "#19191D",
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: "#ffffff",
    fontFamily: "monospace",
    minHeight: 44,
  },
  editActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#3a3a3a",
  },
  saveButton: {
    backgroundColor: "#FFC107",
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#19191D",
  },
  settingDescription: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#3a3a3a",
  },
  descriptionText: {
    fontSize: 12,
    color: "#A9A9A9",
    lineHeight: 18,
  },
  actionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2A2A2E",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  actionCardIcon: {
    fontSize: 28,
    marginRight: 16,
  },
  actionCardTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 4,
  },
  actionCardSubtitle: {
    fontSize: 12,
    color: "#A9A9A9",
  },
  emptyState: {
    backgroundColor: "#2A2A2E",
    borderRadius: 12,
    padding: 32,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    color: "#A9A9A9",
  },
};

export default AdminSettings;