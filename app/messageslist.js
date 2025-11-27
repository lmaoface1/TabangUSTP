import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useAuth } from "../contexts/AuthContext";
import { Stack } from "expo-router";
import Messages from "../components/messages";
import {
  getConversations,
  subscribeToConversations,
  unsubscribeFromMessages,
} from "../services/messageService";
import {
  getUserPresence,
  subscribeToPresence,
  unsubscribeFromPresence,
  setUserOnline,
  formatLastSeen,
} from "../services/presenceService";
import messagesListStyles from "../styles/messagesListStyles";

export default function MessagesListScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [conversations, setConversations] = useState([]);
  const [presenceData, setPresenceData] = useState({}); // Track online status for each user
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showMessages, setShowMessages] = useState(false);
  const [messageTarget, setMessageTarget] = useState(null);

  useEffect(() => {
    if (user) {
      // Set current user as online
      setUserOnline();

      // Load conversations
      loadConversations();

      // Subscribe to conversation changes
      const conversationSub = subscribeToConversations(user.id, () => {
        loadConversations();
      });

      return () => {
        unsubscribeFromMessages(conversationSub);
      };
    }
  }, [user]);

  const loadConversations = async () => {
    try {
      const { data, error } = await getConversations();

      if (error) {
        console.error("Error loading conversations:", error);
        return;
      }

      if (data) {
        setConversations(data);

        // Load presence data for each conversation
        data.forEach(async (conv) => {
          if (conv.otherUser?.id) {
            await loadUserPresence(conv.otherUser.id);
          }
        });
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadUserPresence = async (userId) => {
    try {
      const { data, error } = await getUserPresence(userId);

      if (!error && data) {
        setPresenceData((prev) => ({
          ...prev,
          [userId]: data,
        }));

        // Subscribe to this user's presence changes
        const presenceSub = subscribeToPresence(userId, (newPresence) => {
          setPresenceData((prev) => ({
            ...prev,
            [userId]: newPresence,
          }));
        });

        // Clean up subscription when component unmounts
        return () => unsubscribeFromPresence(presenceSub);
      }
    } catch (error) {
      console.error(`Error loading presence for user ${userId}:`, error);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadConversations();
  };

  const handleConversationPress = (conv) => {
    setMessageTarget({
      id: conv.otherUser.id,
      name: conv.otherUser.full_name,
      avatar_url: conv.otherUser.avatar_url,
    });
    setShowMessages(true);
  };

  const formatTimeAgo = (date) => {
    if (!date) return "";

    const now = new Date();
    const messageDate = new Date(date);
    const diffMs = now - messageDate;
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h`;

    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d`;

    // Format as date for older messages
    return messageDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const renderItem = ({ item }) => {
    const presence = presenceData[item.otherUser?.id];
    const isOnline = presence?.is_online || false;
    const lastSeenText = presence
      ? formatLastSeen(presence.last_seen)
      : "Offline";

    return (
      <TouchableOpacity
        style={messagesListStyles.conversationCard}
        onPress={() => handleConversationPress(item)}
        activeOpacity={0.7}
      >
        {/* Avatar with Online Status */}
        <View style={messagesListStyles.avatarContainer}>
          {item.otherUser?.avatar_url ? (
            <Image
              source={{ uri: item.otherUser.avatar_url }}
              style={messagesListStyles.avatar}
            />
          ) : (
            <View style={messagesListStyles.avatarPlaceholder}>
              <Text style={messagesListStyles.avatarText}>
                {item.otherUser?.full_name?.charAt(0).toUpperCase() || "?"}
              </Text>
            </View>
          )}

          {/* Online Status Indicator */}
          <View
            style={[
              messagesListStyles.onlineIndicator,
              isOnline
                ? messagesListStyles.onlineIndicatorActive
                : messagesListStyles.onlineIndicatorInactive,
            ]}
          />
        </View>

        {/* Conversation Info */}
        <View style={messagesListStyles.conversationContent}>
          <View style={messagesListStyles.headerRow}>
            <Text style={messagesListStyles.userName} numberOfLines={1}>
              {item.otherUser?.full_name || "Unknown User"}
            </Text>
            <Text style={messagesListStyles.timestamp}>
              {formatTimeAgo(
                item.lastMessage?.created_at || item.last_message_at
              )}
            </Text>
          </View>

          <View style={messagesListStyles.messageRow}>
            <Text
              style={[
                messagesListStyles.lastMessage,
                item.unreadCount > 0 && messagesListStyles.lastMessageUnread,
              ]}
              numberOfLines={1}
            >
              {item.lastMessage?.content || "Start a conversation..."}
            </Text>

            {/* Unread Badge */}
            {item.unreadCount > 0 && (
              <View style={messagesListStyles.unreadBadge}>
                <Text style={messagesListStyles.unreadText}>
                  {item.unreadCount > 9 ? "9+" : item.unreadCount}
                </Text>
              </View>
            )}
          </View>

          {/* Online Status Text */}
          {isOnline && (
            <Text style={messagesListStyles.activeStatusText}>
              {lastSeenText}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={messagesListStyles.container}>
        <View style={messagesListStyles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFC107" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={messagesListStyles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={messagesListStyles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={messagesListStyles.backButton}
        >
          <Image
            source={require("../assets/left-arrow.png")}
            style={messagesListStyles.backButtonText}
          />
        </TouchableOpacity>
        <Text style={messagesListStyles.headerTitle}>Messages</Text>
        <View style={messagesListStyles.headerRight} />
      </View>

      {/* Conversations List */}
      <FlatList
        data={conversations}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={messagesListStyles.listContent}
        ListEmptyComponent={
          <View style={messagesListStyles.emptyContainer}>
            <Text style={messagesListStyles.emptyIcon}>💬</Text>
            <Text style={messagesListStyles.emptyText}>No messages yet</Text>
            <Text style={messagesListStyles.emptySubtext}>
              Start a conversation from Browse or Transactions!
            </Text>
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#FFC107"
          />
        }
      />

      {/* Messages Modal */}
      {messageTarget && (
        <Messages
          visible={showMessages}
          onClose={() => {
            setShowMessages(false);
            setMessageTarget(null);
            loadConversations(); // Refresh list when closing
          }}
          user={messageTarget}
        />
      )}
    </SafeAreaView>
  );
}
