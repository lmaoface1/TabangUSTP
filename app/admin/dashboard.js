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
import { useRouter } from "expo-router";
import { getDashboardStats, getRecentActivity, getAllUsers } from "../../services/adminService";
import adminStyles from "../../styles/adminStyles";

const AdminDashboard = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [bannedCount, setBannedCount] = useState(0);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [statsRes, activityRes, usersRes] = await Promise.all([
        getDashboardStats(),
        getRecentActivity(5),
        getAllUsers(1, 100), // Get first 100 users to count banned
      ]);

      if (statsRes.data) setStats(statsRes.data);
      if (activityRes.data) setRecentActivity(activityRes.data);
      
      // Count banned users
      if (usersRes.data) {
        const banned = usersRes.data.filter(user => user.role === 'banned').length;
        setBannedCount(banned);
      }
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

  const navigateToBannedUsers = () => {
    // Navigate to users screen with filter for banned users
    router.push({
      pathname: "admin/users",
      params: { filter: "banned" }
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={adminStyles.container}>
        <View style={adminStyles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFC107" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={adminStyles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FFC107" />
        }
      >
        {/* Header */}
        <View style={adminStyles.headerWrapper}>
          <View style={adminStyles.header}>
            <View>
              <Text style={adminStyles.headerTitle}>Admin Dashboard</Text>
              <Text style={adminStyles.headerSubtitle}>Tabang USTP Management</Text>
            </View>
            <View style={adminStyles.adminBadge}>
              <Text style={adminStyles.adminBadgeText}>🛡️ ADMIN</Text>
            </View>
          </View>
        </View>

        {/* Stats Cards */}
        <View style={adminStyles.statsGrid}>
          <View style={adminStyles.statCard}>
            <Text style={adminStyles.statIcon}>👥</Text>
            <Text style={adminStyles.statValue}>{stats?.totalUsers || 0}</Text>
            <Text style={adminStyles.statLabel}>Total Users</Text>
          </View>

          <View style={adminStyles.statCard}>
            <Text style={adminStyles.statIcon}>💼</Text>
            <Text style={adminStyles.statValue}>{stats?.totalTransactions || 0}</Text>
            <Text style={adminStyles.statLabel}>Transactions</Text>
          </View>

          <View style={adminStyles.statCard}>
            <Text style={adminStyles.statIcon}>📋</Text>
            <Text style={adminStyles.statValue}>{stats?.totalRequests || 0}</Text>
            <Text style={adminStyles.statLabel}>Requests</Text>
          </View>

          <View style={adminStyles.statCard}>
            <Text style={adminStyles.statIcon}>💡</Text>
            <Text style={adminStyles.statValue}>{stats?.totalOffers || 0}</Text>
            <Text style={adminStyles.statLabel}>Offers</Text>
          </View>

          <View style={adminStyles.statCard}>
            <Text style={adminStyles.statIcon}>💰</Text>
            <Text style={adminStyles.statValue}>{stats?.totalCredits || 0}</Text>
            <Text style={adminStyles.statLabel}>Total Credits</Text>
          </View>

          <View style={adminStyles.statCard}>
            <Text style={adminStyles.statIcon}>⭐</Text>
            <Text style={adminStyles.statValue}>
              {stats?.totalUsers > 0 
                ? ((stats?.totalTransactions || 0) / stats.totalUsers).toFixed(1)
                : "0.0"}
            </Text>
            <Text style={adminStyles.statLabel}>Avg Activity</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={adminStyles.section}>
          <Text style={adminStyles.sectionTitle}>Quick Actions</Text>
          <View style={adminStyles.actionsGrid}>
            <TouchableOpacity
              style={adminStyles.actionCardWithShadow}
              onPress={() => router.push("admin/users")}
            >
              <View style={[adminStyles.actionIconContainer, adminStyles.iconBlue]}>
                <Text style={adminStyles.actionIconLarge}>👥</Text>
              </View>
              <Text style={adminStyles.actionText}>Manage Users</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={adminStyles.actionCardWithShadow}
              onPress={() => router.push("admin/content")}
            >
              <View style={[adminStyles.actionIconContainer, adminStyles.iconPurple]}>
                <Text style={adminStyles.actionIconLarge}>📝</Text>
              </View>
              <Text style={adminStyles.actionText}>Content Moderation</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={adminStyles.actionCardWithShadow}
              onPress={() => router.push("admin/analytics")}
            >
              <View style={[adminStyles.actionIconContainer, adminStyles.iconGreen]}>
                <Text style={adminStyles.actionIconLarge}>📊</Text>
              </View>
              <Text style={adminStyles.actionText}>Analytics</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={adminStyles.actionCardWithShadow}
              onPress={() => router.push("admin/logs")}
            >
              <View style={[adminStyles.actionIconContainer, adminStyles.iconOrange]}>
                <Text style={adminStyles.actionIconLarge}>📜</Text>
              </View>
              <Text style={adminStyles.actionText}>Admin Logs</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={adminStyles.actionCardWithShadow}
              onPress={navigateToBannedUsers}
            >
              <View style={[adminStyles.actionIconContainer, adminStyles.iconRed]}>
                <Text style={adminStyles.actionIconLarge}>🚫</Text>
              </View>
              <Text style={adminStyles.actionText}>Banned Users</Text>
              {bannedCount > 0 && (
                <View style={adminStyles.actionBadge}>
                  <Text style={adminStyles.actionBadgeText}>{bannedCount}</Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={adminStyles.actionCardWithShadow}
              onPress={() => router.push("/(tabs)")}
            >
              <View style={[adminStyles.actionIconContainer, adminStyles.iconYellow]}>
                <Text style={adminStyles.actionIconLarge}>🏠</Text>
              </View>
              <Text style={adminStyles.actionText}>Back to App</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Activity */}
        <View style={adminStyles.section}>
          <Text style={adminStyles.sectionTitle}>Recent Activity</Text>
          {recentActivity.length > 0 ? (
            recentActivity.map((activity) => (
              <View key={activity.id} style={adminStyles.activityCard}>
                <View style={adminStyles.activityHeader}>
                  <Text style={adminStyles.activityTitle} numberOfLines={1}>
                    {activity.title}
                  </Text>
                  <View style={[adminStyles.statusBadge, { 
                    backgroundColor: activity.status === 'completed' ? '#10B981' : '#FFC107' 
                  }]}>
                    <Text style={adminStyles.statusText}>
                      {activity.status}
                    </Text>
                  </View>
                </View>
                <Text style={adminStyles.activitySubtitle} numberOfLines={1}>
                  {activity.requester?.full_name} → {activity.provider?.full_name}
                </Text>
                <View style={adminStyles.activityFooter}>
                  <Text style={adminStyles.activityCredits}>{activity.credits} U-Points</Text>
                  <Text style={adminStyles.activityDate}>
                    {new Date(activity.created_at).toLocaleDateString()}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <View style={adminStyles.emptyState}>
              <Text style={adminStyles.emptyText}>No recent activity</Text>
            </View>
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default AdminDashboard;