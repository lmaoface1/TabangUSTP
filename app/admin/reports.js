import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Modal,
  TextInput,
} from "react-native";
import { useRouter } from "expo-router";
import {
  getReports,
  resolveReport,
  dismissReport,
  banUser,
  deletePost,
} from "../../services/adminService";

const AdminReports = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [actionModalVisible, setActionModalVisible] = useState(false);
  const [filterStatus, setFilterStatus] = useState("pending");

  useEffect(() => {
    loadReports();
  }, [filterStatus]);

  const loadReports = async () => {
    setLoading(true);
    const { data } = await getReports(filterStatus);
    if (data) setReports(data);
    setLoading(false);
    setRefreshing(false);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadReports();
  };

  const handleReportAction = (report) => {
    setSelectedReport(report);
    setActionModalVisible(true);
  };

  const handleBanUser = async () => {
    Alert.alert(
      "Ban User",
      `Are you sure you want to ban ${selectedReport.reported_user?.full_name}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Ban",
          style: "destructive",
          onPress: async () => {
            const { error } = await banUser(
              selectedReport.reported_user_id,
              `Reported: ${selectedReport.reason}`
            );
            if (error) {
              Alert.alert("Error", "Failed to ban user");
            } else {
              await resolveReport(selectedReport.id);
              Alert.alert("Success", "User has been banned");
              setActionModalVisible(false);
              loadReports();
            }
          },
        },
      ]
    );
  };

  const handleDeletePost = async () => {
    if (!selectedReport.reported_item_id || !selectedReport.reported_item_type) {
      Alert.alert("Error", "Cannot delete - item info missing");
      return;
    }

    Alert.alert(
      "Delete Post",
      `Delete this ${selectedReport.reported_item_type}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const { error } = await deletePost(
              selectedReport.reported_item_type,
              selectedReport.reported_item_id,
              `Reported: ${selectedReport.reason}`
            );
            if (error) {
              Alert.alert("Error", "Failed to delete post");
            } else {
              await resolveReport(selectedReport.id);
              Alert.alert("Success", "Post has been deleted");
              setActionModalVisible(false);
              loadReports();
            }
          },
        },
      ]
    );
  };

  const handleDismiss = async () => {
    const { error } = await dismissReport(selectedReport.id);
    if (error) {
      Alert.alert("Error", "Failed to dismiss report");
    } else {
      Alert.alert("Success", "Report dismissed");
      setActionModalVisible(false);
      loadReports();
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "#FFC107";
      case "resolved":
        return "#10B981";
      case "dismissed":
        return "#666";
      default:
        return "#FFC107";
    }
  };

  const renderReport = (report) => (
    <View key={report.id} style={styles.reportCard}>
      <View style={styles.reportHeader}>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(report.status) },
          ]}
        >
          <Text style={styles.statusText}>{report.status}</Text>
        </View>
        <Text style={styles.reportDate}>
          {new Date(report.created_at).toLocaleDateString()}
        </Text>
      </View>

      <View style={styles.reportBody}>
        <Text style={styles.reportType}>
          {report.reported_item_type.toUpperCase()}
        </Text>
        <Text style={styles.reportReason}>Reason: {report.reason}</Text>
        {report.description && (
          <Text style={styles.reportDescription}>{report.description}</Text>
        )}
      </View>

      <View style={styles.reportUsers}>
        <View style={styles.userInfo}>
          <Text style={styles.userLabel}>Reporter:</Text>
          <View style={styles.userRow}>
            <Image
              source={
                report.reporter?.avatar_url
                  ? { uri: report.reporter.avatar_url }
                  : require("../../assets/john.png")
              }
              style={styles.userAvatar}
            />
            <Text style={styles.userName}>{report.reporter?.full_name}</Text>
          </View>
        </View>

        {report.reported_user && (
          <View style={styles.userInfo}>
            <Text style={styles.userLabel}>Reported User:</Text>
            <View style={styles.userRow}>
              <Image
                source={
                  report.reported_user?.avatar_url
                    ? { uri: report.reported_user.avatar_url }
                    : require("../../assets/john.png")
                }
                style={styles.userAvatar}
              />
              <Text style={styles.userName}>
                {report.reported_user?.full_name}
              </Text>
            </View>
          </View>
        )}
      </View>

      {report.status === "pending" && (
        <TouchableOpacity
          style={styles.reviewButton}
          onPress={() => handleReportAction(report)}
        >
          <Text style={styles.reviewButtonText}>Review Report</Text>
        </TouchableOpacity>
      )}
    </View>
  );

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
        <Text style={styles.headerTitle}>Reports Management</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterTabs}>
        <TouchableOpacity
          style={[
            styles.filterTab,
            filterStatus === "pending" && styles.filterTabActive,
          ]}
          onPress={() => setFilterStatus("pending")}
        >
          <Text
            style={[
              styles.filterTabText,
              filterStatus === "pending" && styles.filterTabTextActive,
            ]}
          >
            Pending
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterTab,
            filterStatus === "resolved" && styles.filterTabActive,
          ]}
          onPress={() => setFilterStatus("resolved")}
        >
          <Text
            style={[
              styles.filterTabText,
              filterStatus === "resolved" && styles.filterTabTextActive,
            ]}
          >
            Resolved
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterTab,
            filterStatus === "dismissed" && styles.filterTabActive,
          ]}
          onPress={() => setFilterStatus("dismissed")}
        >
          <Text
            style={[
              styles.filterTabText,
              filterStatus === "dismissed" && styles.filterTabTextActive,
            ]}
          >
            Dismissed
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterTab,
            filterStatus === null && styles.filterTabActive,
          ]}
          onPress={() => setFilterStatus(null)}
        >
          <Text
            style={[
              styles.filterTabText,
              filterStatus === null && styles.filterTabTextActive,
            ]}
          >
            All
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFC107" />
        </View>
      ) : (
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
          {reports.length > 0 ? (
            reports.map((report) => renderReport(report))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📭</Text>
              <Text style={styles.emptyText}>No reports found</Text>
              <Text style={styles.emptySubtext}>
                {filterStatus === "pending"
                  ? "All caught up! No pending reports."
                  : `No ${filterStatus || ""}  reports.`}
              </Text>
            </View>
          )}
          <View style={{ height: 100 }} />
        </ScrollView>
      )}

      {/* Action Modal */}
      <Modal
        visible={actionModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setActionModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Report Actions</Text>
            <Text style={styles.modalSubtitle}>
              What action would you like to take?
            </Text>

            <View style={styles.modalActions}>
              {selectedReport?.reported_user_id && (
                <TouchableOpacity
                  style={[styles.modalActionButton, styles.banButton]}
                  onPress={handleBanUser}
                >
                  <Text style={styles.modalActionText}>🚫 Ban User</Text>
                </TouchableOpacity>
              )}

              {selectedReport?.reported_item_id && (
                <TouchableOpacity
                  style={[styles.modalActionButton, styles.deleteButton]}
                  onPress={handleDeletePost}
                >
                  <Text style={styles.modalActionText}>🗑️ Delete Post</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[styles.modalActionButton, styles.dismissButton]}
                onPress={handleDismiss}
              >
                <Text style={styles.modalActionText}>✓ Dismiss Report</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalActionButton, styles.cancelButton]}
                onPress={() => setActionModalVisible(false)}
              >
                <Text style={styles.modalActionText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  filterTabs: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 8,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#2A2A2E",
    alignItems: "center",
  },
  filterTabActive: {
    backgroundColor: "#FFC107",
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#A9A9A9",
  },
  filterTabTextActive: {
    color: "#19191D",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  reportCard: {
    backgroundColor: "#2A2A2E",
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
  },
  reportHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#19191D",
    textTransform: "uppercase",
  },
  reportDate: {
    fontSize: 12,
    color: "#666",
  },
  reportBody: {
    marginBottom: 16,
  },
  reportType: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFC107",
    marginBottom: 8,
  },
  reportReason: {
    fontSize: 15,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 8,
  },
  reportDescription: {
    fontSize: 14,
    color: "#A9A9A9",
    lineHeight: 20,
  },
  reportUsers: {
    borderTopWidth: 1,
    borderTopColor: "#3a3a3a",
    paddingTop: 12,
    marginBottom: 16,
  },
  userInfo: {
    marginBottom: 12,
  },
  userLabel: {
    fontSize: 11,
    color: "#666",
    marginBottom: 6,
  },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 10,
  },
  userName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#ffffff",
  },
  reviewButton: {
    backgroundColor: "#FFC107",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  reviewButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#19191D",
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#2A2A2E",
    borderRadius: 16,
    padding: 24,
    width: "85%",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: "#A9A9A9",
    marginBottom: 20,
  },
  modalActions: {
    gap: 12,
  },
  modalActionButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  banButton: {
    backgroundColor: "rgba(239, 68, 68, 0.2)",
    borderWidth: 1,
    borderColor: "#ef4444",
  },
  deleteButton: {
    backgroundColor: "rgba(239, 68, 68, 0.2)",
    borderWidth: 1,
    borderColor: "#ef4444",
  },
  dismissButton: {
    backgroundColor: "rgba(16, 185, 129, 0.2)",
    borderWidth: 1,
    borderColor: "#10B981",
  },
  cancelButton: {
    backgroundColor: "#3a3a3a",
  },
  modalActionText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#ffffff",
  },
};

export default AdminReports;