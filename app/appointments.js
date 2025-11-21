import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";

const Appointments = () => {
  const [activeTab, setActiveTab] = useState("Upcoming");

  const upcomingAppointments = [
    {
      id: 1,
      title: "Graphic Design Consultation",
      with: "John Samblacenio",
      date: "2024-11-15",
      time: "2:00 PM",
      status: "Confirmed",
    },
    {
      id: 2,
      title: "Math Tutoring Session",
      with: "Jan Mark Torres",
      date: "2024-11-18",
      time: "10:00 AM",
      status: "Confirmed",
    },
  ];

  const pastAppointments = [
    {
      id: 3,
      title: "Video Editing Project",
      with: "James Patrick Olaivar",
      date: "2024-10-20",
      time: "4:00 PM",
      status: "Completed",
    },
    {
      id: 4,
      title: "Photography Basics",
      with: "Von Ivann Lagumabay",
      date: "2024-10-12",
      time: "1:00 PM",
      status: "Cancelled",
    },
  ];

  const data = activeTab === "History" ? pastAppointments : upcomingAppointments;

  const renderAppointmentCard = (item) => (
    <View key={item.id} style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <View
          style={[
            styles.statusBadge,
            item.status === "Confirmed" && styles.confirmed,
            item.status === "Completed" && styles.completed,
            item.status === "Cancelled" && styles.cancelled,
          ]}
        >
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      <Text style={styles.cardDetail}>With: {item.with}</Text>
      <Text style={styles.cardDetail}>
        Date: {item.date} at {item.time}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "Upcoming" && styles.activeTab]}
          onPress={() => setActiveTab("Upcoming")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "Upcoming" && styles.activeTabText,
            ]}
          >
            Upcoming
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "History" && styles.activeTab]}
          onPress={() => setActiveTab("History")}
        >
          <Text
            style={[styles.tabText, activeTab === "History" && styles.activeTabText]}
          >
            History
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.listContainer}
        showsVerticalScrollIndicator={false}
      >
        {data.map(renderAppointmentCard)}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212" },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#1F1F1F",
    margin: 16,
    borderRadius: 8,
  },
  tab: { flex: 1, padding: 12, alignItems: "center" },
  activeTab: { backgroundColor: "#FFD700", borderRadius: 8 },
  tabText: { color: "#FFFFFF", fontWeight: "500" },
  activeTabText: { color: "#121212", fontWeight: "700" },
  listContainer: { paddingHorizontal: 16 },
  card: {
    backgroundColor: "#1F1F1F",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#FFD700",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  cardTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: { color: "#121212", fontSize: 10, fontWeight: "bold" },
  confirmed: { backgroundColor: "#3498db" },
  completed: { backgroundColor: "#2ecc71" },
  cancelled: { backgroundColor: "#e74c3c" },
  cardDetail: { color: "#A9A9A9", fontSize: 13, marginTop: 4 },
});

export default Appointments;