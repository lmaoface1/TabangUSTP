import { StyleSheet } from "react-native";

// Match user interface color scheme EXACTLY
const COLORS = {
  background: "#19191D",
  card: "#1F1F23",
  cardAlt: "#2A2A2E",
  accent: "#FFC107",
  text: "#FFFFFF",
  textMuted: "#A9A9A9",
  textDim: "#666",
  border: "#3A3A3E",
  success: "#10B981",
  danger: "#ef4444",
  warning: "#FF9800",
  purple: "#8B5CF6",
  blue: "#3B82F6",
};

const adminStyles = StyleSheet.create({
  // ============ CONTAINER STYLES ============
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  // ============ HEADER STYLES (Match Browse/Home) ============
  headerWrapper: {
    backgroundColor: COLORS.card,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    marginBottom: 12,
    elevation: 10,
    shadowColor: COLORS.accent,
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

  headerTitle: {
    fontSize: 32,
    fontWeight: "700",
    color: COLORS.text,
  },

  headerSubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 4,
  },

  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },

  backIcon: {
    fontSize: 24,
    color: COLORS.accent,
  },

  // ============ BADGE STYLES ============
  adminBadge: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  adminBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.background,
  },

  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },

  roleBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.background,
    textTransform: "uppercase",
  },

  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },

  statusText: {
    fontSize: 10,
    fontWeight: "700",
    color: COLORS.background,
    textTransform: "uppercase",
  },

  // ============ SEARCH BAR (Match Browse exactly) ============
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.cardAlt,
    marginHorizontal: 24,
    marginBottom: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },

  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
  },

  // ============ STATS GRID (Match Home quick actions) ============
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    gap: 12,
  },

  statCard: {
    width: "31%",
    backgroundColor: COLORS.cardAlt,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  statIcon: {
    fontSize: 32,
    marginBottom: 8,
  },

  statValue: {
    fontSize: 24,
    fontWeight: "700",
    color: COLORS.accent,
    marginBottom: 4,
  },

  statLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    textAlign: "center",
  },

  // ============ SECTION STYLES ============
  section: {
    paddingHorizontal: 20,
    marginTop: 24,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 16,
  },

  // ============ ACTION GRID (Match Home quick actions with shadows) ============
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },

  actionCard: {
    width: "48%",
    backgroundColor: COLORS.cardAlt,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  // NEW: Action card with shadow (like Home screen)
  actionCardWithShadow: {
    width: "31%",
    backgroundColor: COLORS.cardAlt,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    position: "relative",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },

  // Icon containers (match Home screen exactly)
  actionIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  iconBlue: {
    backgroundColor: "rgba(59, 130, 246, 0.15)",
  },

  iconPurple: {
    backgroundColor: "rgba(139, 92, 246, 0.15)",
  },

  iconOrange: {
    backgroundColor: "rgba(255, 152, 0, 0.15)",
  },

  iconGreen: {
    backgroundColor: "rgba(16, 185, 129, 0.15)",
  },

  iconRed: {
    backgroundColor: "rgba(239, 68, 68, 0.15)",
  },

  iconYellow: {
    backgroundColor: "rgba(255, 193, 7, 0.15)",
  },

  actionIconLarge: {
    fontSize: 28,
  },

  actionIcon: {
    fontSize: 28,
    marginBottom: 8,
  },

  actionText: {
    fontSize: 11,
    color: COLORS.text,
    textAlign: "center",
    fontWeight: "600",
  },

  // Badge for action cards (like notification badge)
  actionBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: COLORS.danger,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    alignItems: "center",
  },

  actionBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: COLORS.text,
  },

  // ============ CARD STYLES (Match Browse cards) ============
  card: {
    backgroundColor: COLORS.cardAlt,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.text,
  },

  cardSubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 4,
  },

  // ============ USER CARD STYLES ============
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },

  userName: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.text,
  },

  userEmail: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },

  userSchoolId: {
    fontSize: 11,
    color: COLORS.textDim,
    marginTop: 2,
  },

  // ============ STATS ROW ============
  userStats: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
  },

  userStat: {
    alignItems: "center",
  },

  userStatLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginBottom: 4,
  },

  userStatValue: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.accent,
  },

  // ============ BUTTON STYLES ============
  actionButton: {
    flex: 1,
    backgroundColor: COLORS.border,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },

  banButton: {
    backgroundColor: "rgba(239, 68, 68, 0.2)",
    borderWidth: 1,
    borderColor: COLORS.danger,
  },

  unbanButton: {
    backgroundColor: "rgba(16, 185, 129, 0.2)",
    borderWidth: 1,
    borderColor: COLORS.success,
  },

  viewButton: {
    backgroundColor: "rgba(255, 193, 7, 0.2)",
    borderWidth: 1,
    borderColor: COLORS.accent,
  },

  deleteButton: {
    backgroundColor: "rgba(239, 68, 68, 0.2)",
    borderWidth: 1,
    borderColor: COLORS.danger,
  },

  actionButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.text,
  },

  // ============ ACTIVITY CARD (Match Home activity) ============
  activityCard: {
    backgroundColor: COLORS.cardAlt,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  activityHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },

  activityTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
  },

  activitySubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 8,
  },

  activityFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  activityCredits: {
    fontSize: 14,
    color: COLORS.accent,
    fontWeight: "600",
  },

  activityDate: {
    fontSize: 11,
    color: COLORS.textDim,
  },

  // ============ EMPTY STATE ============
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 40,
  },

  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },

  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 8,
  },

  emptySubtext: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: "center",
  },

  // ============ MODAL STYLES ============
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalContent: {
    backgroundColor: COLORS.cardAlt,
    borderRadius: 16,
    padding: 24,
    width: "85%",
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 8,
  },

  modalSubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginBottom: 16,
  },

  modalInput: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.text,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  modalButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },

  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },

  modalCancelButton: {
    backgroundColor: COLORS.border,
  },

  modalConfirmButton: {
    backgroundColor: COLORS.accent,
  },

  modalButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.background,
  },

  // ============ PAGINATION ============
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 20,
    gap: 20,
  },

  pageButton: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },

  pageButtonDisabled: {
    backgroundColor: COLORS.border,
    opacity: 0.5,
  },

  pageButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.background,
  },

  pageText: {
    fontSize: 14,
    color: COLORS.text,
  },

  // ============ STATS ROW (For top of screen) ============
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 16,
  },

  statsText: {
    fontSize: 13,
    color: COLORS.textMuted,
  },

  // ============ TABS (Match Browse tabs) ============
  tabContainer: {
    flexDirection: "row",
    paddingHorizontal: 24,
    marginBottom: 16,
    marginLeft: 5,
    gap: 10,
    backgroundColor: COLORS.card,
    alignItems: "center",
    paddingBottom: 10,
    paddingTop: 5,
  },

  tab: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: COLORS.accent,
  },

  activeTab: {
    backgroundColor: COLORS.accent,
  },

  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.accent,
  },

  activeTabText: {
    color: COLORS.background,
  },
});

export default adminStyles;
export { COLORS };