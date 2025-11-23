import { StyleSheet } from "react-native";

const profileStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#19191D",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: "#1F1F23",
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "700",
    color: "#ffffff",
  },
  settingsButton: {
    width: 40,
    height: 45,
    justifyContent: "center",
    alignItems: "center",
  },
  settingsIcon: {
    tintColor: "#FFC107",
    height: 27,
    width: 27,
  },
  profileBanner: {
    height: 180,
    position: "relative",
    marginBottom: 60,
  },
  bannerImage: {
    width: "100%",
    height: "100%",
  },
  avatarWrapper: {
    position: "absolute",
    bottom: -50,
    alignSelf: "center",
    shadowColor: "#FFC107",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: "#FFC107",
  },
  nameContainer: {
    alignItems: "center",
    marginBottom: 24,
    paddingHorizontal: 24,
  },
  nameText: {
    fontSize: 24,
    fontWeight: "700",
    color: "#ffffff",
    textAlign: "center",
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2A2A2E",
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 32,
  },
  statItem: {
    alignItems: "center",
    paddingHorizontal: 20,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFC107",
  },
  statLabel: {
    fontSize: 12,
    color: "#A9A9A9",
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: "#3a3a3a",
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 14,
  },
  aboutCard: {
    backgroundColor: "#2A2A2E",
    borderRadius: 16,
    padding: 18,
  },
  aboutText: {
    fontSize: 15,
    color: "#ffffff",
    lineHeight: 22,
  },
  skillsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  skillBadge: {
    backgroundColor: "#2C2C2E",
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#FFC107",
  },
  skillText: {
    fontSize: 14,
    color: "#FFFFFF",
    fontWeight: "600",
  },
  worksScrollContainer: {
    paddingRight: 24,
  },
  workCard: {
    width: 160,
    height: 140,
    marginRight: 12,
    borderRadius: 16,
    overflow: "hidden",
    elevation: 3,
  },
  workImage: {
    width: "100%",
    height: "100%",
  },
  emptyText: {
    color: "#A9A9A9",
    fontSize: 14,
  },
  emptySubtext: {
    color: "#666",
    fontSize: 12,
    marginTop: 4,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  emptyReviews: {
    alignItems: "center",
    paddingVertical: 32,
    backgroundColor: "#2A2A2E",
    borderRadius: 16,
  },
  // Review Card Styles
  reviewCard: {
    backgroundColor: "#2A2A2E",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  reviewerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  reviewerInfo: {
    flex: 1,
  },
  reviewerName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 4,
  },
  reviewDate: {
    fontSize: 12,
    color: "#666",
  },
  reviewText: {
    fontSize: 14,
    color: "#ffffff",
    lineHeight: 20,
    marginBottom: 8,
  },
  reviewService: {
    fontSize: 12,
    color: "#A9A9A9",
    fontStyle: "italic",
  },
});

export default profileStyles;
