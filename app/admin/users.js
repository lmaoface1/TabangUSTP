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
import { StyleSheet } from "react-native"; // Added import for StyleSheet
import { useRouter } from "expo-router";
import {
  getAllUsers,
  banUser,
  unbanUser,
  adjustUserCredits,
  deleteUserAccount,
} from "../../services/adminService";

const AdminUsers = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  
  // Modal states
  const [selectedUser, setSelectedUser] = useState(null);
  const [actionModalVisible, setActionModalVisible] = useState(false);
  const [creditModalVisible, setCreditModalVisible] = useState(false);
  const [newCreditAmount, setNewCreditAmount] = useState("");
  const [actionReason, setActionReason] = useState("");

  useEffect(() => {
    loadUsers();
  }, [page, searchQuery]);

  const loadUsers = async () => {
    setLoading(true);
    const { data, count } = await getAllUsers(page, 20, searchQuery);
    if (data) setUsers(data);
    if (count) setTotalCount(count);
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
      console.error("Ban error:", error);
    } else {
      Alert.alert("Success", `${selectedUser.full_name} has been banned`);
      setActionModalVisible(false);
      setActionReason("");
      // Reload users to show updated status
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
              console.error("Unban error:", error);
            } else {
              Alert.alert("Success", `${user.full_name} has been unbanned`);
              // Reload users to show updated status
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

    const { error } = await adjustUserCredits(selectedUser.id, amount, actionReason);
    if (error) {
      Alert.alert("Error", "Failed to adjust credits");
      console.error("Adjust credits error:", error);
    } else {
      Alert.alert("Success", `Credits updated to ${amount} for ${selectedUser.full_name}`);
      setCreditModalVisible(false);
      setActionReason("");
      setNewCreditAmount("");
      // Reload users to show updated credits
      await loadUsers();
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin': return '#FFC107';
      case 'banned': return '#ef4444';
      case 'deleted': return '#666';
      default: return '#10B981';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.headerContainer}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>User Management</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <View style={styles.searchIconWrapper}>
            <Image
              source={require("../../assets/mainIcons/search.png")}
              style={styles.searchIcon}
            />
          </View>
          <TextInput
            style={styles.searchInput}
            placeholder="Search users..."
            placeholderTextColor="#A9A9A9"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <Text style={styles.statsText}>Total: {totalCount} users</Text>
          <Text style={styles.statsText}>Page: {page}</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFC107" />
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} style={styles.bodyContainer}>
          {users.map((user) => (
            <View key={user.id} style={styles.userCard}>
              <View style={styles.userHeader}>
                <Image
                  source={user.avatar_url ? { uri: user.avatar_url } : require("../../assets/john.png")}
                  style={styles.avatar}
                />
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{user.full_name || "No Name"}</Text>
                  <Text style={styles.userEmail}>{user.email}</Text>
                  <Text style={styles.userSchoolId}>ID: {user.school_id || "N/A"}</Text>
                </View>
                <View style={[styles.roleBadge, { backgroundColor: getRoleBadgeColor(user.role) }]}>
                  <Text style={styles.roleBadgeText}>{user.role || "user"}</Text>
                </View>
              </View>

              <View style={styles.userStats}>
                <View style={styles.userStat}>
                  <Text style={styles.userStatLabel}>Credits</Text>
                  <Text style={styles.userStatValue}>{user.time_credits || 0}</Text>
                </View>
                <View style={styles.userStat}>
                  <Text style={styles.userStatLabel}>Rating</Text>
                  <Text style={styles.userStatValue}>{user.rating?.toFixed(1) || "0.0"} ★</Text>
                </View>
                <View style={styles.userStat}>
                  <Text style={styles.userStatLabel}>Reviews</Text>
                  <Text style={styles.userStatValue}>{user.total_ratings || 0}</Text>
                </View>
              </View>

              <View style={styles.userActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleAdjustCredits(user)}
                >
                  <Text style={styles.actionButtonText}>💰 Credits</Text>
                </TouchableOpacity>

                {user.role === 'banned' ? (
                  <TouchableOpacity
                    style={[styles.actionButton, styles.unbanButton]}
                    onPress={() => handleUnbanUser(user)}
                  >
                    <Text style={styles.actionButtonText}>✅ Unban</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={[styles.actionButton, styles.banButton]}
                    onPress={() => handleBanUser(user)}
                  >
                    <Text style={styles.actionButtonText}>🚫 Ban</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={[styles.actionButton, styles.viewButton]}
                  onPress={() => router.push(`admin/user-details/${user.id}`)}
                >
                  <Text style={styles.actionButtonText}>👁️ View</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}

          {/* Pagination */}
          <View style={styles.pagination}>
            <TouchableOpacity
              style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}
              onPress={() => setPage(page - 1)}
              disabled={page === 1}
            >
              <Text style={styles.pageButtonText}>Previous</Text>
            </TouchableOpacity>
            <Text style={styles.pageText}>Page {page}</Text>
            <TouchableOpacity
              style={[styles.pageButton, users.length < 20 && styles.pageButtonDisabled]}
              onPress={() => setPage(page + 1)}
              disabled={users.length < 20}
            >
              <Text style={styles.pageButtonText}>Next</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>
      )}

      {/* Ban User Modal */}
      <Modal
        visible={actionModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setActionModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Ban User</Text>
            <Text style={styles.modalSubtitle}>
              Are you sure you want to ban {selectedUser?.full_name}?
            </Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Reason for ban..."
              placeholderTextColor="#A9A9A9"
              value={actionReason}
              onChangeText={setActionReason}
              multiline
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalCancelButton]}
                onPress={() => {
                  setActionModalVisible(false);
                  setActionReason("");
                }}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalConfirmButton]}
                onPress={confirmBan}
              >
                <Text style={styles.modalButtonText}>Ban User</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Adjust Credits Modal */}
      <Modal
        visible={creditModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCreditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Adjust Credits</Text>
            <Text style={styles.modalSubtitle}>
              Current credits: {selectedUser?.time_credits || 0}
            </Text>
            <TextInput
              style={styles.modalInput}
              placeholder="New amount..."
              placeholderTextColor="#A9A9A9"
              value={newCreditAmount}
              onChangeText={setNewCreditAmount}
              keyboardType="number-pad"
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Reason..."
              placeholderTextColor="#A9A9A9"
              value={actionReason}
              onChangeText={setActionReason}
              multiline
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalCancelButton]}
                onPress={() => {
                  setCreditModalVisible(false);
                  setActionReason("");
                  setNewCreditAmount("");
                }}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalConfirmButton]}
                onPress={confirmAdjustCredits}
              >
                <Text style={styles.modalButtonText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#19191D",
  },
  headerContainer: {
    backgroundColor: "#1F1F23",
    paddingBottom: 20,
    borderBottomRightRadius: 32,
    borderBottomLeftRadius: 32,
    marginBottom: 20,
    elevation: 10,
    shadowColor: "#FFC107",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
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
    fontSize: 28,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2A2A2E",
    marginHorizontal: 24,
    marginBottom: 16,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#2a2a2a",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    gap: 10,
  },
  searchIconWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  searchIcon: {
    height: 23,
    width: 23,
    tintColor: "#FFC107",
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#FFFFFF",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  statsText: {
    fontSize: 13,
    color: "#A9A9A9",
  },
  bodyContainer: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  userCard: {
    backgroundColor: "#1c1c1e",  
    borderRadius: 16,           
    padding: 12,                
    marginBottom: 16,           
    borderWidth: 1,
    borderColor: "#2a2a2a",     
    elevation: 2,               
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,        
    shadowRadius: 4,            
  },
  userHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  userEmail: {
    fontSize: 13,
    color: "#A9A9A9",
    marginTop: 2,
  },
  userSchoolId: {
    fontSize: 11,
    color: "#666",
    marginTop: 2,
  },
  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#19191D",
    textTransform: "uppercase",
  },
  userStats: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#3a3a3a",
    marginBottom: 12,
  },
  userStat: {
    alignItems: "center",
  },
  userStatLabel: {
    fontSize: 11,
    color: "#A9A9A9",
    marginBottom: 4,
  },
  userStatValue: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFC107",
  },
  userActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    flex: 1,
    backgroundColor: "#3a3a3a",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  banButton: {
    backgroundColor: "rgba(239, 68, 68, 0.2)",
  },
  unbanButton: {
    backgroundColor: "rgba(16, 185, 129, 0.2)",
  },
  viewButton: {
    backgroundColor: "rgba(255, 193, 7, 0.2)",
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 20,
    gap: 20,
  },
  pageButton: {
    backgroundColor: "#FFC107",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  pageButtonDisabled: {
    backgroundColor: "#3a3a3a",
    opacity: 0.5,
  },
  pageButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#19191D",
  },
  pageText: {
    fontSize: 14,
    color: "#FFFFFF",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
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
    marginBottom: 16,
  },
  modalInput: {
    backgroundColor: "#19191D",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: "#ffffff",
    marginBottom: 12,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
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
    backgroundColor: "#FFC107",
  },
  modalButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#19191D",
  },
});


export default AdminUsers;