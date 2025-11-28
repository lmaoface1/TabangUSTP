import { StyleSheet } from "react-native";

const profileStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#19191D",
  },
  header: {
    position: "absolute",
    zIndex: 10,
    flexDirection: "row",
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: "transparent",
    width: "100%",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "700",
    color: "#ffffff",
  },

  settingButtonWrapper: {
    position: "relative",
    width: 40,
    height: 40,
    marginTop: 10,
    backgroundColor: "rgba(255, 193, 7, 0.1)",
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 193, 7, 0.3)",
  },

  settingsIcon: {
    tintColor: "#FFC107",
    height: 20,
    width: 20,
  },
  profileBanner: {
    height: 200,
    position: "relative",
    marginBottom: 60,
  },
  bannerImage: {
    width: "100%",
    height: "100%",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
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
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 3,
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
    paddingHorizontal: 15,
    gap: 10,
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
    backgroundColor: "#FFC107",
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
  emptyIconImage: {
    width: 56,
    height: 56,
    marginBottom: 8,
    resizeMode: "contain",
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
  adminAccessButton: {
    backgroundColor: "#FFC107",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginHorizontal: 5,
    marginTop: 0,
    marginBottom: 15,
    marginRight: 10,
    height: 40,
  },
  adminAccessIcon: {
    height: 20,
    width: 20,
    marginRight: 8,
    tintColor: "#19191D",
  },
  adminAccessText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#19191D",
  },
});

export default profileStyles;
