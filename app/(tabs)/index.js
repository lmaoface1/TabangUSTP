import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import styles from "../../styles/styles";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Keyboard,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { getUserProfile } from "../../services/profileService";
import { getUnreadCount } from "../../services/notificationService";
import { getActivities } from "../../services/activityService";

const Home = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // User data
  const [profile, setProfile] = useState(null);
  const [notificationCount, setNotificationCount] = useState(0);
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    loadHomeData();
  }, [user]);

  const loadHomeData = async () => {
    try {
      // Fetch profile
      const { data: profileData } = await getUserProfile();
      if (profileData) {
        setProfile(profileData);
      }

      // Fetch unread notifications count
      const { count } = await getUnreadCount();
      setNotificationCount(count || 0);

      // Fetch recent activities
      const { data: activitiesData } = await getActivities(3);
      if (activitiesData) {
        setActivities(activitiesData);
      }
    } catch (error) {
      console.error("Error loading home data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadHomeData();
  };

  const openAppointments = () => {
    router.push("/appointments");
  };

  const openPostRequest = () => {
    router.push("/createpost/request");
  };

  const openNotifications = () => {
    router.push("/settings/notifs");
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      router.push({
        pathname: "/browse/search-results",
        params: { query: searchQuery, tab: "All" },
      });
      Keyboard.dismiss();
      setSearchQuery("");
    }
  };

  const getActivityIcon = (status) => {
    switch (status) {
      case "success":
        return "✓";
      case "new":
        return "+";
      case "pending":
        return "🕐";
      default:
        return "•";
    }
  };

  const getActivityIconStyle = (status) => {
    switch (status) {
      case "success":
        return styles.successIcon;
      case "new":
        return styles.newIcon;
      case "pending":
        return styles.pendingIcon;
      default:
        return styles.successIcon;
    }
  };

  const formatTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);

    if (seconds < 60) return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? "s" : ""} ago`;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" color="#0051ffff" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0051ffff" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.headerContainer}>
          <View style={styles.topRow}>
            <View>
              <Text style={styles.welcomeText}>Hello,</Text>
              <Text style={styles.nameText}>
                {profile?.full_name || profile?.first_name || "User"}!
              </Text>
            </View>
            <TouchableOpacity
              style={styles.notificationButton}
              onPress={openNotifications}
            >
              <View style={styles.notificationWrapper}>
                <Text style={styles.bellIcon}>🔔</Text>
                {notificationCount > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{notificationCount}</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.balanceCard}>
            <Text style={styles.balanceLabelText}>Your Balance</Text>
            <View style={styles.pointsContainer}>
              <Text style={styles.pointsAmount}>
                {profile?.time_credits || 0}
              </Text>
              <Text style={styles.uPointsText}>Time Credits</Text>
            </View>
            <View style={styles.balanceGlow} />
          </View>
        </View>

        {/* Body */}
        <View style={styles.bodyContainer}>
          {/* Search */}
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.input}
              placeholder="Search skills or services"
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
            />
            <View style={styles.searchIconWrapper}>
              <Text style={styles.searchIcon}>🔍</Text>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.sectionHeader}>
            <Text style={styles.bodySublabel}>Quick Actions</Text>
          </View>
          <View style={styles.quickActionsContainer}>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={openAppointments}
            >
              <View style={[styles.actionIconContainer, styles.iconBlue]}>
                <Text style={styles.actionIcon}>📋</Text>
              </View>
              <Text style={styles.actionLabel}>Appointments</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={openPostRequest}
            >
              <View style={[styles.actionIconContainer, styles.iconPurple]}>
                <Text style={styles.actionIcon}>📄</Text>
              </View>
              <Text style={styles.actionLabel}>Post Request</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard}>
              <View style={[styles.actionIconContainer, styles.iconOrange]}>
                <Text style={styles.actionIcon}>⭐</Text>
              </View>
              <Text style={styles.actionLabel}>View Matches</Text>
            </TouchableOpacity>
          </View>

          {/* Recent Activity */}
          <View style={styles.sectionHeader}>
            <Text style={styles.bodySublabel}>Recent Activity</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>See All →</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.activityContainer}>
            {activities.length > 0 ? (
              activities.map((activity) => (
                <TouchableOpacity key={activity.id} style={styles.activityItem}>
                  <View
                    style={[
                      styles.activityIconWrapper,
                      getActivityIconStyle(activity.status),
                    ]}
                  >
                    <Text style={styles.activityIconText}>
                      {getActivityIcon(activity.status)}
                    </Text>
                  </View>
                  <View style={styles.activityContent}>
                    <Text style={styles.activityTitle}>{activity.title}</Text>
                    <Text style={styles.activityDescription}>
                      {activity.description}
                    </Text>
                    <Text style={styles.activityTime}>
                      {formatTimeAgo(activity.created_at)}
                    </Text>
                  </View>
                  <View style={styles.activityArrow}>
                    <Text style={styles.arrowIcon}>›</Text>
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <View style={{ padding: 20, alignItems: "center" }}>
                <Text style={{ color: "#999" }}>No recent activity</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Home;
