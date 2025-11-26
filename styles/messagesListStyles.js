import { StyleSheet } from "react-native";

const messagesListStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#19191D",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  
  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#1F1F23",
    borderBottomWidth: 1,
    borderBottomColor: "#2A2A2E",
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
    backgroundColor: "#2A2A2E",
  },
  backButtonText: {
    color: "#FFC107",
    fontSize: 24,
    fontWeight: "700",
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
    flex: 1,
    textAlign: "center",
  },
  headerRight: {
    width: 40, // Spacer to center title
  },

  // List
  listContent: {
    paddingTop: 8,
    paddingBottom: 20,
  },

  // Conversation Card
  conversationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1F1F23",
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#2A2A2E",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },

  // Avatar
  avatarContainer: {
    position: "relative",
    marginRight: 14,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#2A2A2E",
  },
  avatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#2A2A2E",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#FFC107",
    fontSize: 22,
    fontWeight: "700",
  },

  // Online Status Indicator
  onlineIndicator: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2.5,
    borderColor: "#1F1F23",
  },
  onlineIndicatorActive: {
    backgroundColor: "#10B981", // Green
  },
  onlineIndicatorInactive: {
    backgroundColor: "#6B7280", // Gray
  },

  // Conversation Content
  conversationContent: {
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  userName: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    flex: 1,
  },
  timestamp: {
    color: "#9AA4B2",
    fontSize: 12,
    fontWeight: "500",
    marginLeft: 8,
  },
  
  messageRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  lastMessage: {
    color: "#9AA4B2",
    fontSize: 14,
    fontWeight: "400",
    flex: 1,
    marginRight: 8,
  },
  lastMessageUnread: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  // Active Status Text
  activeStatusText: {
    color: "#10B981",
    fontSize: 11,
    fontWeight: "500",
    marginTop: 2,
  },

  // Unread Badge
  unreadBadge: {
    backgroundColor: "#FFC107",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },
  unreadText: {
    color: "#19191D",
    fontSize: 11,
    fontWeight: "700",
  },

  // Empty State
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
  },
  emptySubtext: {
    color: "#9AA4B2",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
});

export default messagesListStyles;