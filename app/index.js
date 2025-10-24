import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import styles from "../styles/styles";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
} from "react-native";

const Home = () => {
  const [name, setName] = useState("John Roland");
  const [points, setPoints] = useState("5");
  const [notificationCount, setNotificationCount] = useState(3);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <View style={styles.topRow}>
            <View>
              <Text style={styles.welcomeText}>Hello,</Text>
              <Text style={styles.nameText}>{name}!</Text>
            </View>
            <TouchableOpacity>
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
          </View>
        </View>

        {/* Body */}
        <View style={styles.bodyContainer}>
          {/* Search */}
          <View style={styles.searchContainer}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.input}
              placeholder="Search skills or services"
              placeholderTextColor="#999"
            />
            <TouchableOpacity>
              <Text style={styles.filterIcon}>⚙️</Text>
            </TouchableOpacity>
          </View>

          {/* Quick Actions */}
          <Text style={styles.bodySublabel}>Quick Actions</Text>
          <View style={styles.quickActionsContainer}>
            <TouchableOpacity style={styles.actionCard}>
              <View style={styles.actionIconContainer}>
                <Text style={styles.actionIcon}>📋</Text>
              </View>
              <Text style={styles.actionLabel}>Appointments</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard}>
              <View style={styles.actionIconContainer}>
                <Text style={styles.actionIcon}>📄</Text>
              </View>
              <Text style={styles.actionLabel}>Post request</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard}>
              <View style={styles.actionIconContainer}>
                <Text style={styles.actionIcon}>⭐</Text>
              </View>
              <Text style={styles.actionLabel}>View Matches</Text>
            </TouchableOpacity>
          </View>

          {/* Recent Activity */}
          <Text style={styles.bodySublabel}>Recent Activity</Text>
          <View style={styles.activityContainer}>
            <View style={styles.activityItem}>
              <View style={styles.activityIconWrapper}>
                <Text style={styles.activityIconText}>✓</Text>
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>You earned 1 U-Point</Text>
                <Text style={styles.activityDescription}>
                  Coding Assignment for Von Lagumbay
                </Text>
                <Text style={styles.activityTime}>2 hours ago</Text>
              </View>
            </View>

            <View style={styles.activityItem}>
              <View style={styles.activityIconWrapper}>
                <Text style={styles.activityIconText}>+</Text>
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>New match available</Text>
                <Text style={styles.activityDescription}>
                  Graphic Design for Ara Colasite
                </Text>
                <Text style={styles.activityTime}>5 hours ago</Text>
              </View>
            </View>

            <View style={styles.activityItem}>
              <View style={styles.activityIconWrapper}>
                <Text style={styles.activityIconText}>🕐</Text>
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>Request in progress</Text>
                <Text style={styles.activityDescription}>
                  Math Tutoring session scheduled
                </Text>
                <Text style={styles.activityTime}>1 day ago</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Home;
