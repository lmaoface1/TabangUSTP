import { StyleSheet } from "react-native";

const browseStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#19191D", // dark background like index body
  },
  headerWrapper: {
    backgroundColor: "#2a2a2a", // changed to a darker shade
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    marginBottom: 12,
    elevation: 3,
    shadowColor: "#0051ff",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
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
    color: "#ffffff",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1c1c1e",
    marginHorizontal: 24,
    marginTop: 0,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#2a2a2a",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 5,
    color: "#cccccc",
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#ffffff",
  },
  tabsContainer: {
    flexDirection: "row",
    paddingHorizontal: 24,
    marginBottom: 16,
    gap: 10,
    backgroundColor: "#2a2a2a",
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 10,
  },
  tab: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 22,
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: "#FFC107",
  },
  activeTab: {
    backgroundColor: "#FFC107",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFC107",
  },
  activeTabText: {
    color: "#ffffff",
  },
  filterTab: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: "rgba(255, 193, 7, 0.15)",
    borderWidth: 1.5,
    borderColor: "rgba(255, 193, 7, 0.4)",
    gap: 6,
  },
  filterTabIcon: {
    fontSize: 12,
    color: "#FFC107",
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFC107",
  },
  cardsWrapper: {
    backgroundColor: "#19191D",
  },
  flatListContent: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: "#1c1c1e",
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#2a2a2a",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  cardContent: {
    flexDirection: "row",
  },
  profileImage: {
    width: 90,
    height: 110,
    borderRadius: 12,
    backgroundColor: "#2a2a2a",
    marginRight: 14,
  },
  cardInfo: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  titleContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#cccccc",
    marginBottom: 4,
  },
  cardName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#ffffff",
  },
  creditsBadge: {
    backgroundColor: "#FFC107",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  creditsText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#ffffff",
  },
  cardDescription: {
    fontSize: 14,
    color: "#aaaaaa",
    lineHeight: 20,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#2a2a2a",
    borderRadius: 16,
    width: "85%",
    maxHeight: "70%",
    padding: 20,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 16,
    textAlign: "center",
  },
  modalOption: {
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: 20,
    marginBottom: 8,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#FFC107",
  },
  modalOptionSelected: {
    backgroundColor: "#FFC107",
    borderColor: "#FFC107",
  },
  modalOptionText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#e0e0e0",
    textAlign: "center",
  },
  modalOptionTextSelected: {
    color: "#ffffff",
  },
    /* ============================
     NEW FILTER MODAL STYLES BELOW
     ============================ */

  filterModalContent: {
    backgroundColor: "#2a2a2a",
    borderRadius: 16,
    width: "85%",
    maxHeight: "75%",
    padding: 20,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },

  sectionWrapper: {
    marginBottom: 16,
    backgroundColor: "#1c1c1e",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#333",
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 14,
  },

  sectionTitle: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },

  sectionArrow: {
    color: "#FFC107",
    fontSize: 14,
  },

  sectionContent: {
    paddingHorizontal: 14,
    paddingBottom: 14,
  },

  /* --- CHECKBOXES --- */
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },

  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#FFC107",
    marginRight: 10,
  },

  checkboxSelected: {
    backgroundColor: "#FFC107",
  },

  checkboxLabel: {
    color: "#ffffff",
    fontSize: 15,
  },

  /* --- RATING OPTIONS --- */
  ratingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },

  ratingOption: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FFC107",
  },

  ratingOptionSelected: {
    backgroundColor: "#FFC107",
  },

  ratingText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },

  /* --- PROVIDER ROW --- */
  providerRow: {
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#333",
    marginBottom: 8,
    backgroundColor: "#1c1c1e",
    flexDirection: "row",
    justifyContent: "space-between",
  },

  providerSelected: {
    borderColor: "#FFC107",
    backgroundColor: "rgba(255,193,7,0.1)",
  },

  providerName: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "600",
  },

  providerRating: {
    color: "#FFC107",
    fontSize: 14,
    fontWeight: "700",
  },

  /* --- PRICE RANGE --- */
  priceLabel: {
    color: "#ffffff",
    marginTop: 10,
    marginBottom: 4,
    fontSize: 14,
    fontWeight: "600",
  },

  /* --- APPLY BUTTON --- */
  applyButton: {
    marginTop: 18,
    backgroundColor: "#FFC107",
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
  },

  applyButtonText: {
    color: "#000000",
    fontSize: 16,
    fontWeight: "700",
  },

  inputBox: {
    borderWidth: 1,
    borderColor: "#666",
    padding: 8,
    borderRadius: 8,
    marginBottom: 10,
    color: "white",
  },
  inputLabel: {
    color: "#ccc",
    marginBottom: 4,
    fontSize: 14,
  },

});

export default browseStyles;
