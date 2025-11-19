import React, { useState } from "react";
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
} from "react-native";
import { useRouter } from "expo-router";

const Home = () => {
  const router = useRouter();

  const openPostRequest = () => {
    router.push("/createpost/request");
  };

  const openNotifications = () => {
    router.push("/settings/notifs");
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [name, setName] = useState("John Roland");
  const [points, setPoints] = useState("5");
  const [notificationCount, setNotificationCount] = useState(3);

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

  const [showPostRequest, setShowPostRequest] = useState(false);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0051ffff" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <View style={styles.topRow}>
            <View>
              <Text style={styles.welcomeText}>Hello,</Text>
              <Text style={styles.nameText}>{name}!</Text>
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
              <Text style={styles.pointsAmount}>{points}</Text>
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
            <TouchableOpacity style={styles.actionCard}>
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
            <TouchableOpacity style={styles.activityItem}>
              <View style={[styles.activityIconWrapper, styles.successIcon]}>
                <Text style={styles.activityIconText}>✓</Text>
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>You earned 1 U-Point</Text>
                <Text style={styles.activityDescription}>
                  Coding Assignment for Von Lagumbay
                </Text>
                <Text style={styles.activityTime}>2 hours ago</Text>
              </View>
              <View style={styles.activityArrow}>
                <Text style={styles.arrowIcon}>›</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.activityItem}>
              <View style={[styles.activityIconWrapper, styles.newIcon]}>
                <Text style={styles.activityIconText}>+</Text>
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>New match available</Text>
                <Text style={styles.activityDescription}>
                  Graphic Design for Ara Colasite
                </Text>
                <Text style={styles.activityTime}>5 hours ago</Text>
              </View>
              <View style={styles.activityArrow}>
                <Text style={styles.arrowIcon}>›</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.activityItem}>
              <View style={[styles.activityIconWrapper, styles.pendingIcon]}>
                <Text style={styles.activityIconText}>🕐</Text>
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>Request in progress</Text>
                <Text style={styles.activityDescription}>
                  Math Tutoring session scheduled
                </Text>
                <Text style={styles.activityTime}>1 day ago</Text>
              </View>
              <View style={styles.activityArrow}>
                <Text style={styles.arrowIcon}>›</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* render PostRequest as an overlay/modal-like component */}
        {showPostRequest && (
          <PostRequest onClose={() => setShowPostRequest(false)} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default Home;
