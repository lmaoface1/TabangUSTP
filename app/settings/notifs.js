import {
  Text,
  View,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
} from "react-native";
import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import settingStyles from "../../styles/settingStyles";
import { useNotifications } from "../../contexts/NotificationContext";
import { useRouter } from "expo-router";

export default function Notifs() {
  const { notifications, markAsRead, markAllAsRead, loadNotifications } =
    useNotifications();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const handleNotificationPress = async (item) => {
    // Mark as read
    if (!item.isRead) {
      await markAsRead(item.id);
    }

    // Navigate based on notification type
    if (item.type === "message") {
      router.push("/messageslist");
    } else if (item.type === "transaction" || item.type === "offer") {
      router.push("/(tabs)/transact");
    } else if (item.type === "request") {
      router.push("/(tabs)/browse");
    }
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNotifications();
    setRefreshing(false);
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "message":
        return require("../../assets/notifIcons/newmessage.png");
      case "transaction":
        return require("../../assets/notifIcons/done.png");
      case "offer":
        return require("../../assets/notifIcons/offers.png");
      case "request":
        return require("../../assets/notifIcons/listrequest.png");
      case "credits":
        return require("../../assets/notifIcons/success.png");
      default:
        return require("../../assets/mainIcons/notifIcon.png");
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.notificationItem, !item.isRead && styles.unread]}
      onPress={() => handleNotificationPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <Image source={getNotificationIcon(item.type)} style={styles.icon} />
      </View>
      <View style={styles.contentContainer}>
        <Text style={styles.notificationTitle}>{item.title}</Text>
        <Text style={styles.notificationDescription}>{item.message}</Text>
        <Text style={styles.notificationTime}>{item.timestamp}</Text>
      </View>
      {!item.isRead && <View style={styles.unreadDot} />}
    </TouchableOpacity>
  );

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <SafeAreaView style={settingStyles.container}>
      {/* Header with Mark All as Read */}
      {unreadCount > 0 && (
        <View style={styles.headerContainer}>
          <Text style={styles.headerText}>
            {unreadCount} unread notification{unreadCount > 1 ? "s" : ""}
          </Text>
          <TouchableOpacity
            style={styles.markAllButton}
            onPress={handleMarkAllAsRead}
          >
            <Text style={styles.markAllText}>Mark all as read</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContentContainer}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyText}>No Notifications Yet</Text>
            <Text style={styles.emptySubtext}>
              New messages, requests, and offers will appear here.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#1F1F23",
    borderBottomWidth: 1,
    borderBottomColor: "#3A3A3E",
  },
  headerText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  markAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: "#2A2A2E",
  },
  markAllText: {
    color: "#FFC107",
    fontSize: 13,
    fontWeight: "600",
  },
  listContentContainer: {
    padding: 16,
    flexGrow: 1,
  },
  notificationItem: {
    flexDirection: "row",
    backgroundColor: "#1F1F1F",
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
    alignItems: "center",
    shadowColor: "#FFC107",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 5,
  },
  unread: {
    backgroundColor: "#2A2A2E",
    borderLeftWidth: 3,
    borderLeftColor: "#FFC107",
  },
  iconContainer: {
    width: 45,
    height: 45,
    borderRadius: 20,
    backgroundColor: "#333",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  icon: {
    width: 25,
    height: 25,
    tintColor: "#FFC107",
  },
  contentContainer: {
    flex: 1,
  },
  notificationTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  notificationDescription: {
    color: "#E5E5EA",
    fontSize: 14,
    lineHeight: 20,
  },
  notificationTime: {
    color: "#8E8E93",
    fontSize: 12,
    marginTop: 6,
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#FFC107",
    marginLeft: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    marginTop: 100,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#8E8E93",
    textAlign: "center",
  },
});
