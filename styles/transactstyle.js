import { StyleSheet } from "react-native";

const DARK_PALETTE = {
  background: "#19191D",
  card: "#1F1F23",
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
    container: { flex: 1, backgroundColor: colors.background },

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

    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 24,
      paddingVertical: 16,
      backgroundColor: "transparent",
    },

    headerTitle: { fontSize: 32, fontWeight: "700", color: "#ffffff" },

    searchContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#2A2A2E",
      marginHorizontal: 24,
      marginBottom: 16,
      paddingHorizontal: 20,
      paddingVertical: 8,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: "#2a2a2a",
      elevation: 3,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      gap: 10,
    },
    searchIconWrapper: {
      alignItems: "center",
      justifyContent: "center",
    },
    searchIcon: {
      height: 23,
      width: 23,
      tintColor: "#FFC107",
    },
    searchInput: {
      flex: 1,
      fontSize: 15,
      color: "#ffffff",
    },
    filterButton: {
      padding: 8,
    },
    filterIcon: {
      height: 15,
      width: 15,
      tintColor: "#FFC107",
    },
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
    activeTab: { backgroundColor: colors.accent },
    tabText: { fontSize: 14, color: "#FFC107", fontWeight: "600" },
    activeTabText: { color: "#000000ff" },

    cardsContainer: {
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 24,
      backgroundColor: colors.background,
    },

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
    icon: { fontSize: 24, color: colors.headerText },
    icon2: {
      height: 20,
      width: 20,
      tintColor: "#FFC107",
    },
    cardTitle: { fontSize: 16, fontWeight: "700", color: colors.headerText },
    provider: { fontSize: 13, color: colors.muted, marginTop: 2 },
    statusBadge: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 14,
    },
    statusText: { fontSize: 12, color: "#fff", fontWeight: "700" },

    description: { fontSize: 13, color: colors.muted, marginBottom: 12 },
    buttonContainer: { flexDirection: "row", gap: 10, marginTop: 15 },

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
    progressText: { fontSize: 12, color: colors.muted, marginBottom: 12 },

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
    completedInfo: { fontSize: 13, color: colors.muted, marginBottom: 8 },
    ratingLabel: { fontSize: 13, color: colors.muted, marginBottom: 8 },

    starsContainer: { flexDirection: "row", gap: 6 },
    star: { fontSize: 16 },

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

    // DEPRECATED STYLES
    buttonText: { color: "#fff", fontSize: 14, fontWeight: "700" },
    primaryButton: {},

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
    ratingStarsRow: {
      flexDirection: "row",
      justifyContent: "center",
      marginBottom: 16,
    },
    starBig: { fontSize: 32, marginHorizontal: 6 },
    starActive: { color: colors.accent },
    starInactive: { color: colors.muted },
    starTouch: { padding: 6 },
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
    cancelRatingText: { color: colors.headerText, fontWeight: "600" },
    submitRatingBtn: {
      flex: 1,
      marginLeft: 8,
      paddingVertical: 10,
      borderRadius: 10,
      alignItems: "center",
      backgroundColor: colors.accent,
    },
    submitRatingText: { color: "#fff", fontWeight: "700" },
    // Add these inside createTransactStyles function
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
    creditsInfo: {
      fontSize: 13,
      color: colors.accent,
      marginBottom: 8,
      fontWeight: "600",
    },
    roleBadge: {
      alignSelf: "flex-start",
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
      borderWidth: 1,
      marginBottom: 10,
    },
    roleBadgeText: {
      fontSize: 11,
      fontWeight: "700",
      textTransform: "uppercase",
      letterSpacing: 0.5,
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
    header: {
      flexDirection: "row", // ✅ Changed from default to support credits display
      justifyContent: "space-between", // ✅ NEW
      alignItems: "center", // ✅ NEW
      paddingHorizontal: 20,
      paddingVertical: 16,
    },

    // ✅ NEW: Credits display in header
    creditsDisplay: {
      backgroundColor: colors.cardAlt || "#2A2A2E",
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.accent || "#FFC107",
    },

    creditsDisplayText: {
      color: colors.accent || "#FFC107",
      fontSize: 14,
      fontWeight: "600",
    },
  });
}

export function getStatusBadgeColor(status, colors) {
  if (status === "Pending")
    return { backgroundColor: colors.pending || "#FF9800" }; // Corrected property name
  if (status === "In progress") return { backgroundColor: colors.accent };
  if (status === "Completed") return { backgroundColor: colors.success };
  return { backgroundColor: "#999" };
}
