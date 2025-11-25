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
  getContentForModeration,
  deletePost,
} from "../../services/adminService";

const AdminContent = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [content, setContent] = useState([]);
  const [contentType, setContentType] = useState("requests");
  const [selectedItem, setSelectedItem] = useState(null);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteReason, setDeleteReason] = useState("");

  useEffect(() => {
    loadContent();
  }, [contentType]);

  const loadContent = async () => {
    setLoading(true);
    const { data } = await getContentForModeration(contentType);
    if (data) setContent(data);
    setLoading(false);
    setRefreshing(false);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadContent();
  };

  const handleDeletePress = (item) => {
    setSelectedItem(item);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!deleteReason.trim()) {
      Alert.alert("Error", "Please provide a reason for deletion");
      return;
    }

    const type = contentType === "requests" ? "request" : "offer";
    const { error } = await deletePost(type, selectedItem.id, deleteReason);

    if (error) {
      Alert.alert("Error", "Failed to delete post");
    } else {
      Alert.alert("Success", "Post has been deleted");
      setDeleteModalVisible(false);
      setDeleteReason("");
      loadContent();
    }
  };

  const renderContentItem = (item) => (
    <View key={item.id} style={styles.contentCard}>
      <View style={styles.contentHeader}>
        <View style={styles.contentType}>
          <Text style={styles.contentTypeText}>
            {contentType === "requests" ? "📋 REQUEST" : "💡 OFFER"}
          </Text>
        </View>
        <Text style={styles.contentDate}>
          {new Date(item.created_at).toLocaleDateString()}
        </Text>
      </View>

      <Text style={styles.contentTitle}>
        {item.title || item.service_title || "Untitled"}
      </Text>
      <Text style={styles.contentDescription} numberOfLines={3}>
        {item.description || item.service_description || "No description"}
      </Text>

      <View style={styles.contentMeta}>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>Category:</Text>
          <Text style={styles.metaValue}>{item.category}</Text>
        </View>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>Credits:</Text>
          <Text style={styles.metaValue}>{item.credits} U-Points</Text>
        </View>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>Status:</Text>
          <Text style={styles.metaValue}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.contentFooter}>
        <View style={styles.userInfo}>
          <Image
            source={
              item.profiles?.avatar_url
                ? { uri: item.profiles.avatar_url }
                : require("../../assets/john.png")
            }
            style={styles.userAvatar}
          />
          <View>
            <Text style={styles.userName}>{item.profiles?.full_name}</Text>
            <Text style={styles.userEmail}>{item.profiles?.email}</Text>
          </View>
        </View>

        <View style={styles.contentActions}>
          <TouchableOpacity
            style={styles.viewButton}
            onPress={() =>
              router.push(
                `/browse/${contentType === "requests" ? "request" : "offer"}-detail/${item.id}`
              )
            }
          >
            <Text style={styles.actionButtonText}>👁️ View</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeletePress(item)}
          >
            <Text style={styles.actionButtonText}>🗑️ Delete</Text>
          </TouchableOpacity>
        </View>
      </View>

      {item.image_url && (
        <Image source={{ uri: item.image_url }} style={styles.contentImage} />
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
        <Text style={styles.headerTitle}>Content Moderation</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterTabs}>
        <TouchableOpacity
          style={[
            styles.filterTab,
            contentType === "requests" && styles.filterTabActive,
          ]}
          onPress={() => setContentType("requests")}
        >
          <Text
            style={[
              styles.filterTabText,
              contentType === "requests" && styles.filterTabTextActive,
            ]}
          >
            📋 Requests
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterTab,
            contentType === "offers" && styles.filterTabActive,
          ]}
          onPress={() => setContentType("offers")}
        >
          <Text
            style={[
              styles.filterTabText,
              contentType === "offers" && styles.filterTabTextActive,
            ]}
          >
            💡 Offers
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        <Text style={styles.statsText}>
          {content.length} {contentType} found
        </Text>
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
          {content.length > 0 ? (
            content.map((item) => renderContentItem(item))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📭</Text>
              <Text style={styles.emptyText}>No {contentType} found</Text>
              <Text style={styles.emptySubtext}>
                All {contentType} have been reviewed
              </Text>
            </View>
          )}
          <View style={{ height: 100 }} />
        </ScrollView>
      )}

      {/* Delete Modal */}
      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Delete Post</Text>
            <Text style={styles.modalSubtitle}>
              Are you sure you want to delete "{selectedItem?.title}"?
            </Text>
            <Text style={styles.modalWarning}>
              ⚠️ This action cannot be undone
            </Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Reason for deletion..."
              placeholderTextColor="#A9A9A9"
              value={deleteReason}
              onChangeText={setDeleteReason}
              multiline
              numberOfLines={3}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalCancelButton]}
                onPress={() => {
                  setDeleteModalVisible(false);
                  setDeleteReason("");
                }}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalConfirmButton]}
                onPress={confirmDelete}
              >
                <Text style={styles.modalButtonText}>Delete</Text>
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
    gap: 12,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "#2A2A2E",
    alignItems: "center",
  },
  filterTabActive: {
    backgroundColor: "#FFC107",
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#A9A9A9",
  },
  filterTabTextActive: {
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  contentCard: {
    backgroundColor: "#2A2A2E",
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
  },
  contentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  contentType: {
    backgroundColor: "#FFC107",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  contentTypeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#19191D",
  },
  contentDate: {
    fontSize: 12,
    color: "#666",
  },
  contentTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 8,
  },
  contentDescription: {
    fontSize: 14,
    color: "#A9A9A9",
    lineHeight: 20,
    marginBottom: 12,
  },
  contentMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#3a3a3a",
    marginBottom: 12,
  },
  metaItem: {
    alignItems: "center",
  },
  metaLabel: {
    fontSize: 11,
    color: "#666",
    marginBottom: 4,
  },
  metaValue: {
    fontSize: 13,
    fontWeight: "600",
    color: "#FFC107",
  },
  contentFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  userName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#ffffff",
  },
  userEmail: {
    fontSize: 12,
    color: "#A9A9A9",
    marginTop: 2,
  },
  contentActions: {
    flexDirection: "row",
    gap: 8,
  },
  viewButton: {
    backgroundColor: "rgba(255, 193, 7, 0.2)",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FFC107",
  },
  deleteButton: {
    backgroundColor: "rgba(239, 68, 68, 0.2)",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ef4444",
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#ffffff",
  },
  contentImage: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    marginTop: 12,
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
    marginBottom: 12,
  },
  modalWarning: {
    fontSize: 13,
    color: "#ef4444",
    marginBottom: 16,
  },
  modalInput: {
    backgroundColor: "#19191D",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: "#ffffff",
    marginBottom: 16,
    minHeight: 80,
    textAlignVertical: "top",
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  modalCancelButton: {
    backgroundColor: "#3a3a3a",
  },
  modalConfirmButton: {
    backgroundColor: "#ef4444",
  },
  modalButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#ffffff",
  },
};

export default AdminContent;