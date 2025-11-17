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
    marginRight: 10,
    color: "#cccccc",
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#ffffff",
  },
  filterButton: {
    padding: 4,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 10,
  },
  filterIcon: {
    fontSize: 18,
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
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  activeTab: {
    backgroundColor: "#ffffff",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#e0e0e0",
  },
  activeTabText: {
    color: "#0051ff",
  },
  filterTab: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 1,
    borderColor: "#2a2a2a",
    gap: 6,
  },
  filterTabIcon: {
    fontSize: 12,
    color: "#ffffff",
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#ffffff",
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
});

export default browseStyles;
