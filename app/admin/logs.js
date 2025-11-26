import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { getAdminActions } from "../../services/adminService";

const AdminLogs = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    const { data } = await getAdminActions(100);
    if (data) setLogs(data);
    setLoading(false);
    setRefreshing(false);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadLogs();
  };

  const getActionIcon = (actionType) => {
    switch (actionType) {
      case "ban_user":
        return "🚫";
      case "unban_user":
        return "✅";
      case "adjust_credits":
        return "💰";
      case "delete_user":
        return "🗑️";
      case "delete_post":
        return "📝";
      default:
        return "📋";
    }
  };

  const getActionColor = (actionType) => {
    switch (actionType) {
      case "ban_user":
      case "delete_user":
      case "delete_post":
        return "#ef4444";
      case "unban_user":
        return "#10B981";
      case "adjust_credits":
        return "#FFC107";
      default:
        return "#666";
    }
  };

  const formatActionType = (type) => {
    return type
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const renderLog = (log) => (
    <View key={log.id} style={styles.logCard}>
      <View style={styles.logHeader}>
        <View style={styles.logIcon}>
          <Text style={styles.logIconText}>
            {getActionIcon(log.action_type)}
          </Text>
        </View>
        <View style={styles.logHeaderContent}>
          <View style={styles.logTitleRow}>
            <Text style={styles.logAction}>
              {formatActionType(log.action_type)}
            </Text>
            <View
              style={[
                styles.actionTypeBadge,
                { backgroundColor: getActionColor(log.action_type) + "30" },
              ]}
            >
              <Text
                style={[
                  styles.actionTypeText,
                  { color: getActionColor(log.action_type) },
                ]}
              >
                {log.target_type}
              </Text>
            </View>
          </View>
          <Text style={styles.logTimestamp}>
            {new Date(log.created_at).toLocaleString()}
          </Text>
        </View>
      </View>

      <View style={styles.logBody}>
        <View style={styles.adminInfo}>
          <Image
            source={
              log.admin?.avatar_url
                ? { uri: log.admin.avatar_url }
                : require("../../assets/avatar.jpg")
            }
            style={styles.adminAvatar}
          />
          <View>
            <Text style={styles.adminLabel}>Admin:</Text>
            <Text style={styles.adminName}>
              {log.admin?.full_name || "Unknown"}
            </Text>
            <Text style={styles.adminEmail}>{log.admin?.email}</Text>
          </View>
        </View>

        {log.reason && (
          <View style={styles.reasonContainer}>
            <Text style={styles.reasonLabel}>Reason:</Text>
            <Text style={styles.reasonText}>{log.reason}</Text>
          </View>
        )}

        {log.details && (
          <View style={styles.detailsContainer}>
            <Text style={styles.detailsLabel}>Details:</Text>
            <Text style={styles.detailsText}>
              {JSON.stringify(log.details, null, 2)}
            </Text>
          </View>
        )}

        <View style={styles.targetInfo}>
          <Text style={styles.targetLabel}>Target ID:</Text>
          <Text style={styles.targetId}>{log.target_id}</Text>
        </View>
      </View>
    </View>
  );

  const filteredLogs =
    filter === "all" ? logs : logs.filter((log) => log.action_type === filter);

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
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Admin Action Logs</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterChips}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
      >
        <TouchableOpacity
          style={[
            styles.filterChip,
            filter === "all" && styles.filterChipActive,
          ]}
          onPress={() => setFilter("all")}
        >
          <Text
            style={[
              styles.filterChipText,
              filter === "all" && styles.filterChipTextActive,
            ]}
          >
            All ({logs.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterChip,
            filter === "ban_user" && styles.filterChipActive,
          ]}
          onPress={() => setFilter("ban_user")}
        >
          <Text
            style={[
              styles.filterChipText,
              filter === "ban_user" && styles.filterChipTextActive,
            ]}
          >
            🚫 Bans
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterChip,
            filter === "adjust_credits" && styles.filterChipActive,
          ]}
          onPress={() => setFilter("adjust_credits")}
        >
          <Text
            style={[
              styles.filterChipText,
              filter === "adjust_credits" && styles.filterChipTextActive,
            ]}
          >
            💰 Credits
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterChip,
            filter === "delete_post" && styles.filterChipActive,
          ]}
          onPress={() => setFilter("delete_post")}
        >
          <Text
            style={[
              styles.filterChipText,
              filter === "delete_post" && styles.filterChipTextActive,
            ]}
          >
            📝 Deletions
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.statsRow}>
        <Text style={styles.statsText}>
          Showing {filteredLogs.length} of {logs.length} actions
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#FFC107"
          />
        }
      >
        {filteredLogs.length > 0 ? (
          filteredLogs.map((log) => renderLog(log))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📜</Text>
            <Text style={styles.emptyText}>No admin actions found</Text>
            <Text style={styles.emptySubtext}>
              {filter === "all"
                ? "No actions have been logged yet"
                : `No ${formatActionType(filter)} actions found`}
            </Text>
          </View>
        )}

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
  filterChips: {
    marginBottom: 16,
  },
  filterChip: {
    backgroundColor: "#2A2A2E",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  filterChipActive: {
    backgroundColor: "#FFC107",
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#A9A9A9",
  },
  filterChipTextActive: {
    color: "#19191D",
  },
  statsRow: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  statsText: {
    fontSize: 13,
    color: "#A9A9A9",
  },
  logCard: {
    backgroundColor: "#2A2A2E",
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 16,
    padding: 16,
  },
  logHeader: {
    flexDirection: "row",
    marginBottom: 16,
  },
  logIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#19191D",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  logIconText: {
    fontSize: 24,
  },
  logHeaderContent: {
    flex: 1,
  },
  logTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  logAction: {
    fontSize: 16,
    fontWeight: "700",
    color: "#ffffff",
  },
  actionTypeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  actionTypeText: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  logTimestamp: {
    fontSize: 12,
    color: "#666",
  },
  logBody: {
    gap: 12,
  },
  adminInfo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#19191D",
    borderRadius: 12,
    padding: 12,
  },
  adminAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  adminLabel: {
    fontSize: 11,
    color: "#666",
    marginBottom: 2,
  },
  adminName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#ffffff",
  },
  adminEmail: {
    fontSize: 11,
    color: "#A9A9A9",
    marginTop: 2,
  },
  reasonContainer: {
    backgroundColor: "#19191D",
    borderRadius: 12,
    padding: 12,
  },
  reasonLabel: {
    fontSize: 11,
    color: "#666",
    marginBottom: 4,
  },
  reasonText: {
    fontSize: 13,
    color: "#ffffff",
    lineHeight: 18,
  },
  detailsContainer: {
    backgroundColor: "#19191D",
    borderRadius: 12,
    padding: 12,
  },
  detailsLabel: {
    fontSize: 11,
    color: "#666",
    marginBottom: 4,
  },
  detailsText: {
    fontSize: 12,
    color: "#FFC107",
    fontFamily: "monospace",
  },
  targetInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  targetLabel: {
    fontSize: 11,
    color: "#666",
    marginRight: 8,
  },
  targetId: {
    fontSize: 11,
    color: "#A9A9A9",
    fontFamily: "monospace",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#A9A9A9",
    textAlign: "center",
  },
};

export default AdminLogs;
