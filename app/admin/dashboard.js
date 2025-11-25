import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { StyleSheet } from "react-native"; // Added import for StyleSheet
import { useRouter } from "expo-router";
import { getDashboardStats, getRecentActivity } from "../../services/adminService";

const AdminDashboard = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    loadDashboard();
  }, []);

  // Remove any testAuth code if you added it!

  const loadDashboard = async () => {
    try {
      const [statsRes, activityRes] = await Promise.all([
        getDashboardStats(),
        getRecentActivity(5),
      ]);

      if (statsRes.data) setStats(statsRes.data);
      if (activityRes.data) setRecentActivity(activityRes.data);
    } catch (error) {
      console.error("Error loading dashboard:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboard();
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
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FFC107" />
        }
      >
        {/* Header */}
        <View style={styles.headerContainer}>
          <View>
            <Text style={styles.headerTitle}>Admin Dashboard</Text>
            <Text style={styles.headerSubtitle}>Tabang USTP Management</Text>
          </View>
          <View style={styles.adminBadge}>
            <Text style={styles.adminBadgeText}>🛡️ ADMIN</Text>
          </View>
        </View>

        {/* Stats Cards */}
        <View style={styles.bodyContainer}>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statIcon}>👥</Text>
              <Text style={styles.statValue}>{stats?.totalUsers || 0}</Text>
              <Text style={styles.statLabel}>Total Users</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statIcon}>💼</Text>
              <Text style={styles.statValue}>{stats?.totalTransactions || 0}</Text>
              <Text style={styles.statLabel}>Transactions</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statIcon}>📋</Text>
              <Text style={styles.statValue}>{stats?.totalRequests || 0}</Text>
              <Text style={styles.statLabel}>Requests</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statIcon}>💡</Text>
              <Text style={styles.statValue}>{stats?.totalOffers || 0}</Text>
              <Text style={styles.statLabel}>Offers</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statIcon}>💰</Text>
              <Text style={styles.statValue}>{stats?.totalCredits || 0}</Text>
              <Text style={styles.statLabel}>Total Credits</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statIcon}>⭐</Text>
              <Text style={styles.statValue}>
                {stats?.totalUsers > 0 
                  ? ((stats?.totalTransactions || 0) / stats.totalUsers).toFixed(1)
                  : "0.0"}
              </Text>
              <Text style={styles.statLabel}>Avg Activity</Text>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.sectionHeader}>
            <Text style={styles.bodySublabel}>Quick Actions</Text>
          </View>
          <View style={styles.actionsGrid}>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push("admin/users")}
            >
              <View style={[styles.actionIconContainer, styles.iconBlue]}>
                <Text style={styles.actionIcon}>👥</Text>
              </View>
              <Text style={styles.actionLabel}>Manage Users</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push("admin/content")}
            >
              <View style={[styles.actionIconContainer, styles.iconPurple]}>
                <Text style={styles.actionIcon}>📝</Text>
              </View>
              <Text style={styles.actionLabel}>Content Moderation</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push("admin/analytics")}
            >
              <View style={[styles.actionIconContainer, styles.iconOrange]}>
                <Text style={styles.actionIcon}>📊</Text>
              </View>
              <Text style={styles.actionLabel}>Analytics</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push("admin/logs")}
            >
              <View style={[styles.actionIconContainer, styles.iconBlue]}>
                <Text style={styles.actionIcon}>📜</Text>
              </View>
              <Text style={styles.actionLabel}>Admin Logs</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push("/(tabs)")}
            >
              <View style={[styles.actionIconContainer, styles.iconPurple]}>
                <Text style={styles.actionIcon}>🏠</Text>
              </View>
              <Text style={styles.actionLabel}>Back to App</Text>
            </TouchableOpacity>
          </View>

          {/* Recent Activity */}
          <View style={styles.sectionHeader}>
            <Text style={styles.bodySublabel}>Recent Activity</Text>
          </View>

          <View style={styles.activityContainer}>
            {recentActivity.length > 0 ? (
              recentActivity.map((activity) => (
                <View key={activity.id} style={styles.activityItem}>
                  <View style={styles.activityIconWrapper}>
                    <Text style={styles.activityIconText}>
                      {activity.status === 'completed' ? '✓' : activity.status === 'pending' ? '🕐' : '⚙'}
                    </Text>
                  </View>
                  <View style={styles.activityContent}>
                    <Text style={styles.activityTitle} numberOfLines={1}>
                      {activity.title}
                    </Text>
                    <Text style={styles.activityDescription} numberOfLines={1}>
                      {activity.requester?.full_name} → {activity.provider?.full_name}
                    </Text>
                    <View style={styles.activityFooter}>
                      <Text style={styles.activityCredits}>{activity.credits} Time Credits</Text>
                      <Text style={styles.activityTime}>
                        {new Date(activity.created_at).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyActivityContainer}>
                <Text style={styles.emptyActivityIcon}>📭</Text>
                <Text style={styles.emptyActivityText}>No recent activity</Text>
                <Text style={styles.emptyActivitySubtext}>
                  Activity will appear here as users interact.
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#19191D",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  headerContainer: {
    backgroundColor: "#1F1F23",
    padding: 24,
    paddingBottom: 32,
    borderBottomRightRadius: 32,
    borderBottomLeftRadius: 32,
    marginBottom: 20,
    elevation: 10,
    shadowColor: "#FFC107",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#A9A9A9",
    marginTop: 4,
  },
  adminBadge: {
    backgroundColor: "#FFC107",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  adminBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#19191D",
  },
  bodyContainer: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 32,
  },
  statCard: {
    width: "31%",
    backgroundColor: "#2A2A2E",
    borderRadius: 20,
    padding: 16,
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: "#3A3A3E",
  },
  statIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFC107",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: "#A9A9A9",
    textAlign: "center",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  bodySublabel: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 32,
  },
  actionCard: {
    backgroundColor: "#2A2A2E",
    borderRadius: 20,
    padding: 16,
    alignItems: "center",
    width: "31%",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: "#3A3A3E",
  },
  actionIconContainer: {
    width: 65,
    height: 65,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  iconBlue: {
    backgroundColor: "transparent",
  },
  iconPurple: {
    backgroundColor: "transparent",
  },
  iconOrange: {
    backgroundColor: "transparent",
  },
  actionIcon: {
    fontSize: 28,
    color: "#FFC107",
  },
  actionLabel: {
    fontSize: 12,
    color: "#FFFFFF",
    textAlign: "center",
    fontWeight: "600",
    lineHeight: 16,
  },
  activityContainer: {
    marginBottom: 12,
  },
  activityItem: {
    flexDirection: "row",
    backgroundColor: "#2A2A2E",
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: "#3A3A3E",
    alignItems: "center",
  },
  activityIconWrapper: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
    backgroundColor: "#FFC107",
  },
  activityIconText: {
    fontSize: 24,
    color: "#19191D",
    fontWeight: "700",
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  activityDescription: {
    fontSize: 14,
    color: "#A9A9A9",
    marginBottom: 4,
    lineHeight: 18,
  },
  activityFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  activityCredits: {
    fontSize: 14,
    color: "#FFC107",
    fontWeight: "600",
  },
  activityTime: {
    fontSize: 12,
    color: "#7A7A7A",
    fontWeight: "500",
  },
  activityArrow: {
    width: 28,
    height: 28,
    backgroundColor: "rgba(255, 193, 7, 0.1)",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  arrowIcon: {
    fontSize: 20,
    color: "#FFC107",
    fontWeight: "600",
  },
  emptyActivityContainer: {
    alignItems: "center",
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  emptyActivityIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  emptyActivityText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
    marginBottom: 6,
  },
  emptyActivitySubtext: {
    fontSize: 13,
    color: "#A9A9A9",
    textAlign: "center",
  },
});

export default AdminDashboard;
