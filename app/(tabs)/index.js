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
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { getUserProfile } from "../../services/profileService";
import { supabase } from "../../lib/supabase";
import { getTransactions } from "../../services/transactionService";
import { useNotifications } from "../../contexts/NotificationContext";
import NotificationToast from "../../components/NotificationToast";

const Home = () => {
  const router = useRouter();
  const { user } = useAuth();
  const { unreadCount, latestNotification, clearLatestNotification } =
    useNotifications();
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // User data
  const [profile, setProfile] = useState(null);
  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    if (user) {
      loadHomeData();
    }

    const transactionsChannel = supabase
      .channel("public:transactions:home")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "transactions" },
        loadHomeData
      )
      .subscribe();

    const profileChannel = supabase
      .channel(`public:profiles:home:${user?.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "profiles",
          filter: `id=eq.${user?.id}`,
        },
        loadHomeData
      )
      .subscribe();

    return () => {
      supabase.removeChannel(transactionsChannel);
      supabase.removeChannel(profileChannel);
    };
  }, [user]);

  const loadHomeData = async () => {
    try {
      // Fetch profile
      const { data: profileData } = await getUserProfile();
      if (profileData) {
        if (
          profileData.time_credits === null ||
          profileData.time_credits === undefined
        ) {
          await supabase
            .from("profiles")
            .update({ time_credits: 1 })
            .eq("id", user?.id);

          profileData.time_credits = 1;
        }
        setProfile(profileData);
      }

      // Fetch recent transactions and transform to activities
      const { data: transactionsData } = await getTransactions();
      if (transactionsData) {
        const activities = transformTransactionsToActivities(transactionsData);
        setRecentActivities(activities.slice(0, 5));
      }
    } catch (error) {
      console.error("Error loading home data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const transformTransactionsToActivities = (transactions) => {
    return transactions
      .map((tx) => {
        const isRequester = tx.requester_id === user?.id;
        const isProvider = tx.provider_id === user?.id;
        const otherUser = isRequester ? tx.provider : tx.requester;
        const otherUserName = otherUser?.full_name || "Unknown";

        let activity = {
          id: tx.id,
          transactionId: tx.id,
          status: tx.status,
          createdAt: tx.updated_at || tx.created_at,
        };

        switch (tx.status) {
          case "completed":
            if (isProvider) {
              activity.title = `Earned ${tx.credits} Time Credit${
                tx.credits > 1 ? "s" : ""
              }`;
              activity.description = `${tx.title} for ${otherUserName}`;
              activity.icon = require("../../assets/mainIcons/home/check.png");
              activity.iconType = "success";
            } else {
              activity.title = "Service Completed";
              activity.description = `${tx.title} by ${otherUserName}`;
              activity.icon = require("../../assets/mainIcons/home/check.png");
              activity.iconType = "success";
            }
            break;

          case "in_progress":
            if (isProvider) {
              activity.title = "Service in Progress";
              activity.description = `${tx.title} for ${otherUserName}`;
              activity.icon = require("../../assets/mainIcons/home/progress.png");
              activity.iconType = "pending";
            } else {
              activity.title = "Request in Progress";
              activity.description = `${tx.title} by ${otherUserName}`;
              activity.icon = require("../../assets/mainIcons/home/progress.png");
              activity.iconType = "pending";
            }
            break;

          case "pending":
            if (isProvider) {
              activity.title = "New Service Request";
              activity.description = `${tx.title} from ${otherUserName}`;
              activity.icon = require("../../assets/mainIcons/home/plus.png");
              activity.iconType = "new";
            } else {
              activity.title = "Request Pending";
              activity.description = `Waiting for ${otherUserName} to accept`;
              activity.icon = require("../../assets/mainIcons/home/clock.png");
              activity.iconType = "pending";
            }
            break;

          default:
            activity.title = tx.title;
            activity.description = `with ${otherUserName}`;
            activity.icon = require("../../assets/mainIcons/home/exclamation.png");
            activity.iconType = "decline";
        }

        return activity;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadHomeData();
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

  const formatTimeAgo = (date) => {
    if (!date) return "";

    const seconds = Math.floor((new Date() - new Date(date)) / 1000);

    if (seconds < 60) return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} min${minutes > 1 ? "s" : ""} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;
    const weeks = Math.floor(days / 7);
    return `${weeks} week${weeks > 1 ? "s" : ""} ago`;
  };

  const getActivityIconStyle = (iconType) => {
    switch (iconType) {
      case "success":
        return styles.successIcon;
      case "new":
        return styles.newIcon;
      case "pending":
        return styles.pendingIcon;
      case "decline":
        return styles.declineIcon;
      default:
        return styles.defaultIcon;
    }
  };

  const handleActivityPress = (activity) => {
    router.push("/(tabs)/transact");
  };

  const displayCredits = profile?.time_credits ?? 1;

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" color="#FFC107" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0051ffff" />

      {/* 🔔 NOTIFICATION TOAST */}
      {latestNotification && (
        <NotificationToast
          notification={latestNotification}
          onClose={clearLatestNotification}
        />
      )}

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
        {/* Header */}
        <View style={styles.headerContainer}>
          <View style={styles.topRow}>
            <View>
              <Text style={styles.welcomeText}>Hello,</Text>
              <Text style={styles.nameText}>
                {profile?.first_name || "User"}!
              </Text>
            </View>
            <TouchableOpacity
              style={styles.notificationButton}
              onPress={openNotifications}
            >
              <View style={styles.notificationWrapper}>
                <Image
                  source={require("../../assets/mainIcons/notifIcon.png")}
                  style={styles.bellIcon}
                />
                {unreadCount > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.balanceCard}>
            <Text style={styles.balanceLabelText}>Your Balance</Text>
            <View style={styles.pointsContainer}>
              <Text style={styles.pointsAmount}>{displayCredits}</Text>
              <Text style={styles.uPointsText}>
                Time Credit{displayCredits !== 1 ? "s" : ""}
              </Text>
            </View>
            {displayCredits === 0 && (
              <Text style={styles.lowCreditsWarning}>
                💡 Offer services to earn credits!
              </Text>
            )}
            <View style={styles.balanceGlow} />
          </View>
        </View>

        {/* Body */}
        <View style={styles.bodyContainer}>
          {/* Search */}
          <View style={styles.searchContainer}>
            <View style={styles.searchIconWrapper}>
              <Image
                source={require("../../assets/mainIcons/search.png")}
                style={styles.searchIcon}
              />
            </View>
            <TextInput
              style={styles.input}
              placeholder="Search for skills or services"
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
            />
          </View>

          {/* Quick Actions */}
          <View style={styles.sectionHeader}>
            <Text style={styles.bodySublabel}>Quick Actions</Text>
          </View>
          <View style={styles.quickActionsContainer}>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push("/(tabs)/transact")}
            >
              <View style={[styles.actionIconContainer, styles.iconBlue]}>
                <Image
                  source={require("../../assets/mainIcons/pending.png")}
                  style={styles.actionIcon}
                />
              </View>
              <Text style={styles.actionLabel}>Pendings</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={openPostRequest}
            >
              <View style={[styles.actionIconContainer, styles.iconPurple]}>
                <Image
                  source={require("../../assets/mainIcons/pencil.png")}
                  style={styles.actionIcon}
                />
              </View>
              <Text style={styles.actionLabel}>Post Request</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push("/messageslist")}
            >
              <View style={[styles.actionIconContainer, styles.iconOrange]}>
                <Image
                  source={require("../../assets/mainIcons/message.png")}
                  style={styles.actionIcon}
                />
              </View>
              <Text style={styles.actionLabel}>Messages</Text>
            </TouchableOpacity>
          </View>

          {/* Recent Activity */}
          <View style={styles.sectionHeader}>
            <Text style={styles.bodySublabel}>Recent Activity</Text>
            <TouchableOpacity onPress={() => router.push("/(tabs)/transact")}>
              <View style={styles.seeAllWrapper}>
                <Text style={styles.seeAllText}>See All</Text>
                <Image
                  source={require("../../assets/right-arrow.png")}
                  style={styles.seeAllIcon}
                />
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.activityContainer}>
            {recentActivities.length > 0 ? (
              recentActivities.map((activity) => (
                <TouchableOpacity
                  key={activity.id}
                  style={styles.activityItem}
                  onPress={() => handleActivityPress(activity)}
                >
                  <View style={styles.activityIconWrapper}>
                    <Image
                      style={[
                        styles.activityIconText,
                        getActivityIconStyle(activity.iconType),
                      ]}
                      source={activity.icon}
                    />
                  </View>
                  <View style={styles.activityContent}>
                    <Text style={styles.activityTitle}>{activity.title}</Text>
                    <Text style={styles.activityDescription} numberOfLines={1}>
                      {activity.description}
                    </Text>
                    <Text style={styles.activityTime}>
                      {formatTimeAgo(activity.createdAt)}
                    </Text>
                  </View>
                  <View style={styles.activityArrow}>
                    <Text style={styles.arrowIcon}>›</Text>
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.emptyActivityContainer}>
                <Image
                  source={require("../../assets/mainIcons/home/empty_activity.png")}
                  style={styles.emptyActivityImage}
                />
                <Text style={styles.emptyActivityText}>No recent activity</Text>
                <Text style={styles.emptyActivitySubtext}>
                  Start by browsing requests or posting your own!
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

export default Home;
