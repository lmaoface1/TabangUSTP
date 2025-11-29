import { StyleSheet } from "react-native";

// Color Palettes
const DARK_PALETTE = {
  background: "#19191D",
  card: "#1F1F23",
  cardAlt: "#2A2A2E",
  headerText: "#F5E6C8",
  muted: "#9aa4b2",
  accent: "#FFB400",
  danger: "#ef4444",
  success: "#10B981",
  pending: "#FF9800",
  border: "#22262a",
  progressTrack: "#0b202f",
  overlay: "rgba(2,6,23,0.45)",
  shadow: "rgba(0,0,0,0.36)",
};

const LIGHT_PALETTE = {
  background: "#f7f8fb",
  card: "#ffffff",
  headerText: "#0f1720",
  muted: "#6b7280",
  accent: "#0b78ff",
  danger: "#ef4444",
  success: "#10B981",
  pending: "#FF9800",
  border: "#eef1f6",
  progressTrack: "#e6eefc",
  overlay: "rgba(0,0,0,0.35)",
  shadowLight: "rgba(2,6,23,0.06)",
};

export function getColors(scheme) {
  return DARK_PALETTE;
}

export function createTransactStyles(colors) {
  return StyleSheet.create({
    // ===== CONTAINER =====
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    // ===== HEADER WRAPPER =====
    headerWrapper: {
      backgroundColor: "#1F1F23",
      borderBottomLeftRadius: 18,
      borderBottomRightRadius: 18,
      marginBottom: 12,
      elevation: 10,
      shadowColor: "#FFC107",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
    },

    // ===== HEADER =====
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 24,
      paddingVertical: 16,
      backgroundColor: "transparent",
    },
    headerTitle: {
      fontSize: 32,
      fontWeight: "700",
      color: "#ffffff",
    },
    creditsDisplay: {
      backgroundColor: colors.cardAlt || "#2A2A2E",
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: "#FFC107",
      flexDirection: "row",
      gap: 6,
      alignItems: "center",
      justifyContent: "center",
    },
    creditsDisplayText: {
      color: "#FFC107",
      fontSize: 14,
      fontWeight: "600",
    },
    creditIcon: {
      width: 16,
      height: 16,
      tintColor: "#FFC107",
    },
    // ===== SEARCH BAR =====
    searchContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#2A2A2E",
      marginHorizontal: 24,
      marginBottom: 16,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: "#2a2a2a",
      elevation: 3,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      gap: 8,
    },
    searchIconWrapper: {
      alignItems: "center",
      justifyContent: "center",
    },
    searchIcon: {
      height: 20,
      width: 20,
      tintColor: "#FFC107",
    },
    searchInput: {
      flex: 1,
      fontSize: 15,
      color: "#ffffff",
      paddingVertical: 4,
    },
    clearButton: {
      padding: 4,
      backgroundColor: "#3A3A3E",
      borderRadius: 12,
      width: 24,
      height: 24,
      justifyContent: "center",
      alignItems: "center",
    },
    clearButtonText: {
      color: "#FFC107",
      fontSize: 12,
      fontWeight: "bold",
    },
    filterButton: {
      padding: 6,
    },
    filterIcon: {
      height: 18,
      width: 18,
      tintColor: "#FFC107",
    },

    // ===== SEARCH RESULTS HEADER =====
    searchResultsHeader: {
      paddingHorizontal: 20,
      paddingVertical: 12,
      backgroundColor: colors.background,
    },
    searchResultsText: {
      fontSize: 14,
      color: colors.muted,
      fontStyle: "italic",
    },

    // ===== TABS =====
    tabContainer: {
      flexDirection: "row",
      paddingHorizontal: 24,
      marginBottom: 16,
      marginLeft: 5,
      gap: 10,
      backgroundColor: colors.card,
      alignItems: "center",
      paddingBottom: 10,
      paddingTop: 10,
    },
    tab: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 18,
      backgroundColor: "transparent",
      borderWidth: 1,
      borderColor: "#FFC107",
    },
    activeTab: {
      backgroundColor: colors.accent,
    },
    tabText: {
      fontSize: 14,
      color: "#FFC107",
      fontWeight: "600",
    },
    activeTabText: {
      color: "#000000ff",
    },

    // ===== CARDS CONTAINER =====
    cardsContainer: {
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 24,
      backgroundColor: colors.background,
    },

    // ===== CARD =====
    card: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 14,
      marginBottom: 14,
      borderWidth: 0,
      shadowColor: colors.shadow || colors.shadowLight,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 3,
    },

    // Role Badge
    roleBadge: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 6,
      borderWidth: 1.5,
      marginBottom: 12,
      alignSelf: "flex-start",
    },
    roleBadgeIcon: {
      fontSize: 16,
      marginRight: 6,
    },
    roleBadgeText: {
      fontSize: 11,
      fontWeight: "700",
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },

    // Card Header
    cardHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 10,
    },
    titleSection: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
      gap: 10,
    },
    icon: {
      fontSize: 24,
      color: colors.headerText,
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.headerText,
    },
    provider: {
      fontSize: 13,
      color: colors.muted,
      marginTop: 2,
    },
    statusBadge: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 14,
    },
    statusText: {
      fontSize: 12,
      color: "#fff",
      fontWeight: "700",
    },

    // Card Content
    description: {
      fontSize: 13,
      color: colors.muted,
      marginBottom: 12,
    },
    creditsInfo: {
      fontSize: 13,
      color: colors.accent,
      marginBottom: 8,
      fontWeight: "600",
    },
    creditsRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 12,
    },
    creditsLabel: {
      fontSize: 14,
      color: colors.muted,
      marginRight: 8,
    },
    creditsValue: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.accent,
    },

    // Waiting Banner (for awaiting_approval & approved status)
    waitingBanner: {
      backgroundColor: "rgba(255, 193, 7, 0.1)",
      padding: 16,
      borderRadius: 12,
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 16,
      borderWidth: 1,
      borderColor: "rgba(255, 193, 7, 0.3)",
    },
    waitingIcon: {
      fontSize: 20,
      marginRight: 12,
      color: "#FFC107",
    },
    waitingText: {
      flex: 1,
      color: "#FFC107",
      fontSize: 14,
      lineHeight: 20,
      fontWeight: "500",
    },

    // Approved Banner (specific for approved status)
    approvedBanner: {
      backgroundColor: "rgba(16, 185, 129, 0.1)",
      padding: 16,
      borderRadius: 12,
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 16,
      borderWidth: 1,
      borderColor: "rgba(16, 185, 129, 0.3)",
    },
    approvedIcon: {
      fontSize: 20,
      marginRight: 12,
      color: "#10B981",
    },
    approvedText: {
      flex: 1,
      color: "#10B981",
      fontSize: 14,
      lineHeight: 20,
      fontWeight: "500",
    },

    // Ready Banner (for provider in approved status)
    readyBanner: {
      backgroundColor: "rgba(59, 130, 246, 0.1)",
      padding: 16,
      borderRadius: 12,
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 16,
      borderWidth: 1,
      borderColor: "rgba(59, 130, 246, 0.3)",
    },
    readyIcon: {
      fontSize: 20,
      marginRight: 12,
      color: "#3B82F6",
    },
    readyText: {
      flex: 1,
      color: "#3B82F6",
      fontSize: 14,
      lineHeight: 20,
      fontWeight: "500",
    },

    // ===== BUTTONS =====
    buttonContainer: {
      flexDirection: "row",
      gap: 10,
      marginTop: 15,
    },
    acceptButton: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 12,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.success,
      justifyContent: "center",
    },
    acceptButtonText: {
      color: "#FFFFFF",
      fontWeight: "bold",
      fontSize: 13,
    },
    messageButton: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 12,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.accent,
      justifyContent: "center",
    },
    messageButtonText: {
      color: "#FFFFFF",
      fontWeight: "bold",
      fontSize: 13,
    },
    cancelButton: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 12,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.danger,
      justifyContent: "center",
    },
    cancelButtonText: {
      color: "#FFFFFF",
      fontWeight: "700",
      fontSize: 13,
    },
    completeButton: {
      flex: 1.5,
      paddingVertical: 10,
      borderRadius: 12,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.success,
      justifyContent: "center",
    },
    completeButtonText: {
      color: "#FFFFFF",
      fontWeight: "700",
      fontSize: 13,
    },
    rateButton: {
      backgroundColor: colors.accent,
      paddingVertical: 12,
      paddingHorizontal: 20,
      borderRadius: 12,
      alignItems: "center",
      marginTop: 12,
    },
    rateButtonText: {
      color: "#19191D",
      fontSize: 14,
      fontWeight: "700",
    },

    // ===== PROGRESS =====
    progressLabel: {
      fontSize: 13,
      color: colors.muted,
      marginBottom: 8,
      fontWeight: "600",
    },
    progressContainer: {
      height: 8,
      backgroundColor: colors.progressTrack || "#e6eefc",
      borderRadius: 6,
      overflow: "hidden",
      marginBottom: 8,
    },
    progressBar: {
      height: "100%",
      backgroundColor: colors.accent,
      borderRadius: 6,
    },
    progressText: {
      fontSize: 12,
      color: colors.muted,
      marginBottom: 12,
    },

    // ===== COMPLETED STATUS =====
    completedInfo: {
      fontSize: 13,
      color: colors.muted,
      marginBottom: 8,
    },
    ratingLabel: {
      fontSize: 13,
      color: colors.muted,
      marginBottom: 8,
    },
    starsContainer: {
      flexDirection: "row",
      gap: 6,
    },
    star: {
      fontSize: 16,
    },
    reviewContainer: {
      marginTop: 10,
      padding: 10,
      backgroundColor: colors.background,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    reviewLabel: {
      fontSize: 14,
      fontWeight: "bold",
      color: colors.headerText,
      marginBottom: 5,
    },
    reviewText: {
      fontSize: 14,
      color: colors.headerText,
    },
    ratedText: {
      color: colors.success,
      fontSize: 13,
      fontWeight: "600",
      marginTop: 12,
      textAlign: "center",
    },
    waitingRatingText: {
      color: colors.muted,
      fontSize: 13,
      fontStyle: "italic",
      marginTop: 12,
      textAlign: "center",
    },

    // ===== RATING MODAL =====
    ratingOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: colors.overlay || "rgba(2,6,23,0.45)",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 9999,
    },
    ratingModal: {
      width: "86%",
      backgroundColor: colors.card,
      borderRadius: 14,
      padding: 18,
      alignItems: "center",
      shadowColor: colors.shadow || colors.shadowLight,
      shadowOpacity: 0.16,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 6 },
      elevation: 8,
    },
    ratingTitle: {
      fontSize: 16,
      fontWeight: "700",
      marginBottom: 12,
      color: colors.headerText,
    },
    ratingStarsRow: {
      flexDirection: "row",
      justifyContent: "center",
      marginBottom: 16,
    },
    starTouch: {
      padding: 6,
    },
    starBig: {
      fontSize: 32,
      marginHorizontal: 6,
    },
    starActive: {
      color: colors.accent,
    },
    starInactive: {
      color: colors.muted,
    },
    reviewInput: {
      width: "100%",
      minHeight: 80,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 8,
      padding: 10,
      marginBottom: 15,
      color: colors.headerText,
      textAlignVertical: "top",
    },
    ratingButtons: {
      flexDirection: "row",
      width: "100%",
      justifyContent: "space-between",
      marginTop: 6,
    },
    cancelRatingBtn: {
      flex: 1,
      marginRight: 8,
      paddingVertical: 10,
      borderRadius: 10,
      alignItems: "center",
      backgroundColor: colors.border,
    },
    cancelRatingText: {
      color: colors.headerText,
      fontWeight: "600",
    },
    submitRatingBtn: {
      flex: 1,
      marginLeft: 8,
      paddingVertical: 10,
      borderRadius: 10,
      alignItems: "center",
      backgroundColor: colors.accent,
    },
    submitRatingText: {
      color: "#fff",
      fontWeight: "700",
    },

    // ===== EMPTY STATE =====
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: 60,
    },
    emptyIcon: {
      height: 60,
      width: 60,
      tintColor: "#FFC107",
      marginBottom: 20,
    },
    emptyText: {
      fontSize: 18,
      fontWeight: "600",
      color: colors.headerText,
      marginBottom: 8,
    },
    emptySubtext: {
      fontSize: 14,
      color: colors.muted,
      textAlign: "center",
    },
    iconImage: {
      width: 24,
      height: 24,
      tintColor: "#FFC107",
    },
  });
}

// Status Badge Color Helper
export function getStatusBadgeColor(status, colors) {
  switch (status) {
    case "pending":
      return { backgroundColor: "#FFC107" }; // Yellow
    case "awaiting_approval":
      return { backgroundColor: "#FFC107" }; // Yellow (same as pending)
    case "approved":
      return { backgroundColor: "#10B981" }; // Green
    case "in_progress":
      return { backgroundColor: "#3B82F6" }; // Blue
    case "completed":
      return { backgroundColor: "#8B5CF6" }; // Purple
    case "cancelled":
      return { backgroundColor: colors.danger };
    default:
      return { backgroundColor: "#999" };
  }
}
