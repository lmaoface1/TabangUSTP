import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import {
  getUserGrowthData,
  getTransactionVolumeData,
  getTopUsers,
  getDashboardStats,
} from "../../services/adminService";

const { width } = Dimensions.get("window");

const AdminAnalytics = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [growthData, setGrowthData] = useState({});
  const [volumeData, setVolumeData] = useState({});
  const [topUsers, setTopUsers] = useState([]);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const [growth, volume, users, statsData] = await Promise.all([
        getUserGrowthData(),
        getTransactionVolumeData(),
        getTopUsers(5),
        getDashboardStats(),
      ]);

      if (growth.data) setGrowthData(growth.data);
      if (volume.data) setVolumeData(volume.data);
      if (users.data) setTopUsers(users.data);
      if (statsData.data) setStats(statsData.data);
    } catch (error) {
      console.error("Error loading analytics:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadAnalytics();
  };

  const renderSimpleChart = (data, title, color = "#FFC107") => {
    const dates = Object.keys(data);
    const values = Object.values(data);
    const maxValue = Math.max(...values.map(v => typeof v === 'object' ? v.count : v));
    
    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>{title}</Text>
        <View style={styles.chartBars}>
          {dates.slice(-7).map((date, index) => {
            const value = values[dates.indexOf(date)];
            const count = typeof value === 'object' ? value.count : value;
            const height = maxValue > 0 ? (count / maxValue) * 100 : 0;
            
            return (
              <View key={index} style={styles.barWrapper}>
                <View style={styles.barContainer}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: `${height}%`,
                        backgroundColor: color,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.barLabel}>{count}</Text>
                <Text style={styles.barDate}>{date.split('/')[1]}/{date.split('/')[0]}</Text>
              </View>
            );
          })}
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
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Analytics</Text>
        <View style={{ width: 40 }} />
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
        {/* Overview Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview (Last 30 Days)</Text>
          <View style={styles.overviewGrid}>
            <View style={styles.overviewCard}>
              <Text style={styles.overviewIcon}>📈</Text>
              <Text style={styles.overviewValue}>
                {Object.values(growthData).reduce((a, b) => a + b, 0)}
              </Text>
              <Text style={styles.overviewLabel}>New Users</Text>
            </View>

            <View style={styles.overviewCard}>
              <Text style={styles.overviewIcon}>💼</Text>
              <Text style={styles.overviewValue}>
                {Object.values(volumeData).reduce((a, b) => a + (b.count || 0), 0)}
              </Text>
              <Text style={styles.overviewLabel}>Transactions</Text>
            </View>

            <View style={styles.overviewCard}>
              <Text style={styles.overviewIcon}>💰</Text>
              <Text style={styles.overviewValue}>
                {Object.values(volumeData).reduce((a, b) => a + (b.credits || 0), 0)}
              </Text>
              <Text style={styles.overviewLabel}>Credits Moved</Text>
            </View>

            <View style={styles.overviewCard}>
              <Text style={styles.overviewIcon}>👥</Text>
              <Text style={styles.overviewValue}>{stats?.totalUsers || 0}</Text>
              <Text style={styles.overviewLabel}>Total Users</Text>
            </View>
          </View>
        </View>

        {/* User Growth Chart */}
        {Object.keys(growthData).length > 0 && (
          <View style={styles.section}>
            {renderSimpleChart(growthData, "User Growth (Last 7 Days)", "#10B981")}
          </View>
        )}

        {/* Transaction Volume Chart */}
        {Object.keys(volumeData).length > 0 && (
          <View style={styles.section}>
            {renderSimpleChart(volumeData, "Transaction Volume (Last 7 Days)", "#FFC107")}
          </View>
        )}

        {/* Top Users */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Top Active Users</Text>
          {topUsers.length > 0 ? (
            topUsers.map((user, index) => (
              <View key={user.id} style={styles.userCard}>
                <View style={styles.userRank}>
                  <Text style={styles.userRankText}>#{index + 1}</Text>
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{user.full_name}</Text>
                  <Text style={styles.userEmail}>{user.email}</Text>
                </View>
                <View style={styles.userStats}>
                  <Text style={styles.userStatValue}>
                    {user.transactionCount}
                  </Text>
                  <Text style={styles.userStatLabel}>transactions</Text>
                </View>
                <View style={styles.userStats}>
                  <Text style={styles.userStatValue}>
                    {user.rating?.toFixed(1) || "0.0"} ★
                  </Text>
                  <Text style={styles.userStatLabel}>rating</Text>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No user data available</Text>
            </View>
          )}
        </View>

        {/* System Health */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Health</Text>
          <View style={styles.healthCard}>
            <View style={styles.healthItem}>
              <Text style={styles.healthLabel}>Active Requests</Text>
              <Text style={styles.healthValue}>{stats?.totalRequests || 0}</Text>
              <View style={styles.healthBar}>
                <View style={[styles.healthBarFill, { width: '70%', backgroundColor: '#FFC107' }]} />
              </View>
            </View>

            <View style={styles.healthItem}>
              <Text style={styles.healthLabel}>Active Offers</Text>
              <Text style={styles.healthValue}>{stats?.totalOffers || 0}</Text>
              <View style={styles.healthBar}>
                <View style={[styles.healthBarFill, { width: '60%', backgroundColor: '#10B981' }]} />
              </View>
            </View>

            <View style={styles.healthItem}>
              <Text style={styles.healthLabel}>Pending Reports</Text>
              <Text style={styles.healthValue}>{stats?.pendingReports || 0}</Text>
              <View style={styles.healthBar}>
                <View style={[styles.healthBarFill, { width: `${Math.min((stats?.pendingReports || 0) * 10, 100)}%`, backgroundColor: '#ef4444' }]} />
              </View>
            </View>

            <View style={styles.healthItem}>
              <Text style={styles.healthLabel}>Total Credits</Text>
              <Text style={styles.healthValue}>{stats?.totalCredits || 0}</Text>
              <View style={styles.healthBar}>
                <View style={[styles.healthBarFill, { width: '85%', backgroundColor: '#8B5CF6' }]} />
              </View>
            </View>
          </View>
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
  overviewGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  overviewCard: {
    width: "48%",
    backgroundColor: "#2A2A2E",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
  },
  overviewIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  overviewValue: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFC107",
    marginBottom: 4,
  },
  overviewLabel: {
    fontSize: 12,
    color: "#A9A9A9",
    textAlign: "center",
  },
  chartContainer: {
    backgroundColor: "#2A2A2E",
    borderRadius: 16,
    padding: 16,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 16,
  },
  chartBars: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
    height: 150,
  },
  barWrapper: {
    flex: 1,
    alignItems: "center",
    marginHorizontal: 2,
  },
  barContainer: {
    height: 100,
    width: "100%",
    justifyContent: "flex-end",
    marginBottom: 4,
  },
  bar: {
    width: "100%",
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    minHeight: 2,
  },
  barLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 2,
  },
  barDate: {
    fontSize: 9,
    color: "#666",
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2A2A2E",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  userRank: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFC107",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  userRankText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#19191D",
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#ffffff",
  },
  userEmail: {
    fontSize: 11,
    color: "#A9A9A9",
    marginTop: 2,
  },
  userStats: {
    alignItems: "center",
    marginLeft: 12,
  },
  userStatValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFC107",
  },
  userStatLabel: {
    fontSize: 10,
    color: "#666",
    marginTop: 2,
  },
  healthCard: {
    backgroundColor: "#2A2A2E",
    borderRadius: 16,
    padding: 16,
  },
  healthItem: {
    marginBottom: 16,
  },
  healthLabel: {
    fontSize: 13,
    color: "#A9A9A9",
    marginBottom: 6,
  },
  healthValue: {
    fontSize: 20,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 8,
  },
  healthBar: {
    height: 8,
    backgroundColor: "#3a3a3a",
    borderRadius: 4,
    overflow: "hidden",
  },
  healthBarFill: {
    height: "100%",
    borderRadius: 4,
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

export default AdminAnalytics;