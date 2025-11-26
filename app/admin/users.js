import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  ActivityIndicator,
  Modal,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import {
  getAllUsers,
  banUser,
  unbanUser,
  adjustUserCredits,
} from "../../services/adminService";
import adminStyles from "../../styles/adminStyles";

const AdminUsers = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [filterBanned, setFilterBanned] = useState(params?.filter === "banned");

  const [selectedUser, setSelectedUser] = useState(null);
  const [actionModalVisible, setActionModalVisible] = useState(false);
  const [creditModalVisible, setCreditModalVisible] = useState(false);
  const [newCreditAmount, setNewCreditAmount] = useState("");
  const [actionReason, setActionReason] = useState("");

  useEffect(() => {
    loadUsers();
  }, [page, searchQuery, filterBanned]);

  const loadUsers = async () => {
    setLoading(true);
    const { data, count } = await getAllUsers(page, 20, searchQuery);

    let filteredData = data || [];
    if (filterBanned) {
      filteredData = filteredData.filter((user) => user.role === "banned");
    }

    setUsers(filteredData);
    setTotalCount(count || 0);
    setLoading(false);
  };

  const handleBanUser = (user) => {
    setSelectedUser(user);
    setActionModalVisible(true);
  };

  const confirmBan = async () => {
    if (!actionReason.trim()) {
      Alert.alert("Error", "Please provide a reason");
      return;
    }

    const { error } = await banUser(selectedUser.id, actionReason);
    if (error) {
      Alert.alert("Error", "Failed to ban user");
    } else {
      Alert.alert("Success", `${selectedUser.full_name} has been banned`);
      setActionModalVisible(false);
      setActionReason("");
      await loadUsers();
    }
  };

  const handleUnbanUser = async (user) => {
    Alert.alert(
      "Unban User",
      `Are you sure you want to unban ${user.full_name}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Unban",
          onPress: async () => {
            const { error } = await unbanUser(user.id);
            if (error) {
              Alert.alert("Error", "Failed to unban user");
            } else {
              Alert.alert("Success", `${user.full_name} has been unbanned`);
              await loadUsers();
            }
          },
        },
      ]
    );
  };

  const handleAdjustCredits = (user) => {
    setSelectedUser(user);
    setNewCreditAmount(user.time_credits.toString());
    setCreditModalVisible(true);
  };

  const confirmAdjustCredits = async () => {
    const amount = parseInt(newCreditAmount);
    if (isNaN(amount) || amount < 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    if (!actionReason.trim()) {
      Alert.alert("Error", "Please provide a reason");
      return;
    }

    const { error } = await adjustUserCredits(
      selectedUser.id,
      amount,
      actionReason
    );
    if (error) {
      Alert.alert("Error", "Failed to adjust credits");
    } else {
      Alert.alert("Success", `Credits updated to ${amount}`);
      setCreditModalVisible(false);
      setActionReason("");
      setNewCreditAmount("");
      await loadUsers();
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case "admin":
        return "#FFC107";
      case "banned":
        return "#ef4444";
      case "deleted":
        return "#666";
      default:
        return "#10B981";
    }
  };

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
          <Text style={adminStyles.headerTitle}>User Management</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Search */}
        <View style={adminStyles.searchContainer}>
          <TextInput
            style={adminStyles.searchInput}
            placeholder="Search users..."
            placeholderTextColor="#A9A9A9"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Stats */}
      <View style={adminStyles.statsRow}>
        <Text style={adminStyles.statsText}>Total: {totalCount} users</Text>
        <Text style={adminStyles.statsText}>Page: {page}</Text>
      </View>

      {loading ? (
        <View style={adminStyles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFC107" />
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {users.map((user) => (
            <View
              key={user.id}
              style={[adminStyles.card, { marginHorizontal: 20 }]}
            >
              <View style={adminStyles.cardHeader}>
                <Image
                  source={
                    user.avatar_url
                      ? { uri: user.avatar_url }
                      : require("../../assets/avatar.jpg")
                  }
                  style={adminStyles.avatar}
                />
                <View style={{ flex: 1 }}>
                  <Text style={adminStyles.userName}>
                    {user.full_name || "No Name"}
                  </Text>
                  <Text style={adminStyles.userEmail}>{user.email}</Text>
                  <Text style={adminStyles.userSchoolId}>
                    ID: {user.school_id || "N/A"}
                  </Text>
                </View>
                <View
                  style={[
                    adminStyles.roleBadge,
                    { backgroundColor: getRoleBadgeColor(user.role) },
                  ]}
                >
                  <Text style={adminStyles.roleBadgeText}>
                    {user.role || "user"}
                  </Text>
                </View>
              </View>

              <View style={adminStyles.userStats}>
                <View style={adminStyles.userStat}>
                  <Text style={adminStyles.userStatLabel}>Credits</Text>
                  <Text style={adminStyles.userStatValue}>
                    {user.time_credits || 0}
                  </Text>
                </View>
                <View style={adminStyles.userStat}>
                  <Text style={adminStyles.userStatLabel}>Rating</Text>
                  <Text style={adminStyles.userStatValue}>
                    {user.rating?.toFixed(1) || "0.0"} ★
                  </Text>
                </View>
                <View style={adminStyles.userStat}>
                  <Text style={adminStyles.userStatLabel}>Reviews</Text>
                  <Text style={adminStyles.userStatValue}>
                    {user.total_ratings || 0}
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: "row", gap: 8 }}>
                <TouchableOpacity
                  style={adminStyles.actionButton}
                  onPress={() => handleAdjustCredits(user)}
                >
                  <Text style={adminStyles.actionButtonText}>💰 Credits</Text>
                </TouchableOpacity>

                {user.role === "banned" ? (
                  <TouchableOpacity
                    style={[adminStyles.actionButton, adminStyles.unbanButton]}
                    onPress={() => handleUnbanUser(user)}
                  >
                    <Text style={adminStyles.actionButtonText}>✅ Unban</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={[adminStyles.actionButton, adminStyles.banButton]}
                    onPress={() => handleBanUser(user)}
                  >
                    <Text style={adminStyles.actionButtonText}>🚫 Ban</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={[adminStyles.actionButton, adminStyles.viewButton]}
                  onPress={() => router.push(`admin/user-details/${user.id}`)}
                >
                  <Text style={adminStyles.actionButtonText}>👁️ View</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}

          {/* Pagination */}
          <View style={adminStyles.pagination}>
            <TouchableOpacity
              style={[
                adminStyles.pageButton,
                page === 1 && adminStyles.pageButtonDisabled,
              ]}
              onPress={() => setPage(page - 1)}
              disabled={page === 1}
            >
              <Text style={adminStyles.pageButtonText}>Previous</Text>
            </TouchableOpacity>
            <Text style={adminStyles.pageText}>Page {page}</Text>
            <TouchableOpacity
              style={[
                adminStyles.pageButton,
                users.length < 20 && adminStyles.pageButtonDisabled,
              ]}
              onPress={() => setPage(page + 1)}
              disabled={users.length < 20}
            >
              <Text style={adminStyles.pageButtonText}>Next</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>
      )}

      {/* Ban Modal */}
      <Modal visible={actionModalVisible} transparent animationType="fade">
        <View style={adminStyles.modalOverlay}>
          <View style={adminStyles.modalContent}>
            <Text style={adminStyles.modalTitle}>Ban User</Text>
            <Text style={adminStyles.modalSubtitle}>
              Are you sure you want to ban {selectedUser?.full_name}?
            </Text>
            <TextInput
              style={adminStyles.modalInput}
              placeholder="Reason for ban..."
              placeholderTextColor="#A9A9A9"
              value={actionReason}
              onChangeText={setActionReason}
              multiline
            />
            <View style={adminStyles.modalButtons}>
              <TouchableOpacity
                style={[adminStyles.modalButton, adminStyles.modalCancelButton]}
                onPress={() => {
                  setActionModalVisible(false);
                  setActionReason("");
                }}
              >
                <Text style={adminStyles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  adminStyles.modalButton,
                  adminStyles.modalConfirmButton,
                ]}
                onPress={confirmBan}
              >
                <Text style={adminStyles.modalButtonText}>Ban User</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Credits Modal */}
      <Modal visible={creditModalVisible} transparent animationType="fade">
        <View style={adminStyles.modalOverlay}>
          <View style={adminStyles.modalContent}>
            <Text style={adminStyles.modalTitle}>Adjust Credits</Text>
            <Text style={adminStyles.modalSubtitle}>
              Current: {selectedUser?.time_credits || 0}
            </Text>
            <TextInput
              style={adminStyles.modalInput}
              placeholder="New amount..."
              placeholderTextColor="#A9A9A9"
              value={newCreditAmount}
              onChangeText={setNewCreditAmount}
              keyboardType="number-pad"
            />
            <TextInput
              style={adminStyles.modalInput}
              placeholder="Reason..."
              placeholderTextColor="#A9A9A9"
              value={actionReason}
              onChangeText={setActionReason}
              multiline
            />
            <View style={adminStyles.modalButtons}>
              <TouchableOpacity
                style={[adminStyles.modalButton, adminStyles.modalCancelButton]}
                onPress={() => {
                  setCreditModalVisible(false);
                  setActionReason("");
                  setNewCreditAmount("");
                }}
              >
                <Text style={adminStyles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  adminStyles.modalButton,
                  adminStyles.modalConfirmButton,
                ]}
                onPress={confirmAdjustCredits}
              >
                <Text style={adminStyles.modalButtonText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default AdminUsers;
