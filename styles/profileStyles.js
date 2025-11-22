import { StyleSheet } from "react-native";

const profileStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#19191D", // dark background like index body
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: "#19191D", // match container background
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
    backgroundColor: "rgba(255, 255, 255, 0)",
    borderRadius: 20,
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
  bannerOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 81, 255, 0.1)",
  },
  avatarWrapper: {
    position: "absolute",
    bottom: -50,
    alignSelf: "center",
    shadowColor: "#0051ff",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 5,
    borderColor: "#ffffff",
  },
  avatarText: {
    fontSize: 36,
    fontWeight: "700",
    color: "#ffffff",
  },
  nameContainer: {
    alignItems: "center",
    marginBottom: 24,
    paddingHorizontal: 24,
  },
  nameText: {
    fontSize: 22,
    fontWeight: "700",
    color: "#ffffff",
    textAlign: "center",
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 14,
  },
  aboutCard: {
    backgroundColor: "#2A2A2E",
    borderRadius: 16,
    padding: 18,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  aboutText: {
    fontSize: 15,
    color: "#ffffff",
    lineHeight: 22,
    marginBottom: 16,
  },
  skillsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  skillBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2C2C2E",
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginRight: 10,
    marginBottom: 10,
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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  workImage: {
    width: "100%",
    height: "100%",
  },
  workPlaceholder: {
    width: "100%",
    height: "100%",
    backgroundColor: "#e6f0ff",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#cce0ff",
    borderStyle: "dashed",
  },
  workPlaceholderIcon: {
    fontSize: 40,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  editIcon: {
    fontSize: 18,
    color: "#007AFF",
  },

  editButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 10,
  },

  editButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },

  bannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    justifyContent: "center",
    alignItems: "center",
    opacity: 0,
  },

  editBannerText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  avatarEditOverlay: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#007AFF",
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#fff",
  },

  avatarEditText: {
    fontSize: 14,
  },

  addSkillButton: {
    backgroundColor: "#2C2C2E",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#FFC107",
    borderStyle: "dashed",
  },

  addSkillText: {
    color: "#FFC107",
    fontSize: 14,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  skillIcon: {
    fontSize: 16,
    marginRight: 6,
  },

  addWorkCard: {
    width: 150,
    height: 150,
    borderRadius: 12,
    backgroundColor: "#F0F0F0",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#007AFF",
    borderStyle: "dashed",
    marginRight: 15,
  },

  addWorkIcon: {
    fontSize: 40,
    color: "#007AFF",
    marginBottom: 8,
  },

  addWorkText: {
    color: "#007AFF",
    fontSize: 14,
    fontWeight: "600",
  },

  workDeleteOverlay: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(255, 59, 48, 0.9)",
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    opacity: 0,
  },

  workDeleteText: {
    fontSize: 16,
  },
});

export default profileStyles;
