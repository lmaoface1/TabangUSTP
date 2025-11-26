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
import adminStyles from "../../styles/adminStyles";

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
    <View key={item.id} style={[adminStyles.card, { marginHorizontal: 20 }]}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <View style={[adminStyles.roleBadge, { backgroundColor: "#FFC107" }]}>
          <Text style={adminStyles.roleBadgeText}>
            {contentType === "requests" ? "📋 REQUEST" : "💡 OFFER"}
          </Text>
        </View>
        <Text style={adminStyles.activityDate}>
          {new Date(item.created_at).toLocaleDateString()}
        </Text>
      </View>

      <Text style={adminStyles.cardTitle}>
        {item.title || item.skill_title || "Untitled"}
      </Text>
      <Text style={adminStyles.cardSubtitle} numberOfLines={3}>
        {item.description || item.service_description || "No description"}
      </Text>

      <View style={adminStyles.userStats}>
        <View style={adminStyles.userStat}>
          <Text style={adminStyles.userStatLabel}>Category</Text>
          <Text style={adminStyles.userStatValue}>{item.category}</Text>
        </View>
        <View style={adminStyles.userStat}>
          <Text style={adminStyles.userStatLabel}>Credits</Text>
          <Text style={adminStyles.userStatValue}>{item.credits}</Text>
        </View>
        <View style={adminStyles.userStat}>
          <Text style={adminStyles.userStatLabel}>Status</Text>
          <Text style={adminStyles.userStatValue}>{item.status}</Text>
        </View>
      </View>

      <View style={adminStyles.cardHeader}>
        <Image
          source={
            item.profiles?.avatar_url
              ? { uri: item.profiles.avatar_url }
              : require("../../assets/avatar.jpg")
          }
          style={[
            adminStyles.avatar,
            { width: 40, height: 40, borderRadius: 20 },
          ]}
        />
        <View style={{ flex: 1 }}>
          <Text style={adminStyles.userName}>{item.profiles?.full_name}</Text>
          <Text style={adminStyles.userEmail}>{item.profiles?.email}</Text>
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
        <TouchableOpacity
          style={[
            adminStyles.actionButton,
            adminStyles.viewButton,
            { flex: 1 },
          ]}
          onPress={() =>
            Alert.alert("Info", `Viewing ${item.title || item.skill_title}`)
          }
        >
          <Text style={adminStyles.actionButtonText}>👁️ Info</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            adminStyles.actionButton,
            adminStyles.deleteButton,
            { flex: 1 },
          ]}
          onPress={() => handleDeletePress(item)}
        >
          <Text style={adminStyles.actionButtonText}>🗑️ Delete</Text>
        </TouchableOpacity>
      </View>

      {item.image_url && (
        <Image
          source={{ uri: item.image_url }}
          style={{
            width: "100%",
            height: 200,
            borderRadius: 12,
            marginTop: 12,
          }}
        />
      )}
    </View>
  );

  return (
    <SafeAreaView style={adminStyles.container}>
      {/* Header */}
      <View style={adminStyles.headerWrapper}>
        <View style={adminStyles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={adminStyles.backButton}
          >
            <Text style={adminStyles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={adminStyles.headerTitle}>Content Moderation</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Tabs */}
        <View style={adminStyles.tabContainer}>
          <TouchableOpacity
            style={[
              adminStyles.tab,
              contentType === "requests" && adminStyles.activeTab,
            ]}
            onPress={() => setContentType("requests")}
          >
            <Text
              style={[
                adminStyles.tabText,
                contentType === "requests" && adminStyles.activeTabText,
              ]}
            >
              📋 Requests
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              adminStyles.tab,
              contentType === "offers" && adminStyles.activeTab,
            ]}
            onPress={() => setContentType("offers")}
          >
            <Text
              style={[
                adminStyles.tabText,
                contentType === "offers" && adminStyles.activeTabText,
              ]}
            >
              💡 Offers
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={adminStyles.statsRow}>
        <Text style={adminStyles.statsText}>
          {content.length} {contentType} found
        </Text>
      </View>

      {loading ? (
        <View style={adminStyles.loadingContainer}>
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
            <View style={adminStyles.emptyState}>
              <Text style={adminStyles.emptyIcon}>📭</Text>
              <Text style={adminStyles.emptyText}>No {contentType} found</Text>
              <Text style={adminStyles.emptySubtext}>
                All {contentType} have been reviewed
              </Text>
            </View>
          )}
          <View style={{ height: 100 }} />
        </ScrollView>
      )}

      {/* Delete Modal */}
      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={adminStyles.modalOverlay}>
          <View style={adminStyles.modalContent}>
            <Text style={adminStyles.modalTitle}>Delete Post</Text>
            <Text style={adminStyles.modalSubtitle}>
              Delete "{selectedItem?.title || selectedItem?.skill_title}"?
            </Text>
            <Text style={[adminStyles.modalSubtitle, { color: "#ef4444" }]}>
              ⚠️ This action cannot be undone
            </Text>
            <TextInput
              style={[
                adminStyles.modalInput,
                { minHeight: 80, textAlignVertical: "top" },
              ]}
              placeholder="Reason for deletion..."
              placeholderTextColor="#A9A9A9"
              value={deleteReason}
              onChangeText={setDeleteReason}
              multiline
            />
            <View style={adminStyles.modalButtons}>
              <TouchableOpacity
                style={[adminStyles.modalButton, adminStyles.modalCancelButton]}
                onPress={() => {
                  setDeleteModalVisible(false);
                  setDeleteReason("");
                }}
              >
                <Text style={adminStyles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  adminStyles.modalButton,
                  { backgroundColor: "#ef4444" },
                ]}
                onPress={confirmDelete}
              >
                <Text style={adminStyles.modalButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default AdminContent;
