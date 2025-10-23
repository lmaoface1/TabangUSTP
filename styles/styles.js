import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f0f0",
  },
  headerContainer: {
    backgroundColor: "#0051ff",
    padding: 22,
    paddingBottom: 40,
    borderBottomRightRadius: 24,
    borderBottomLeftRadius: 24,
    marginBottom: 14,
    elevation: 1,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14,
  },
  welcomeText: {
    color: "white",
    fontSize: 30,
    fontWeight: "400",
  },
  nameText: {
    color: "white",
    fontSize: 30,
    fontWeight: "600",
  },
  notificationWrapper: {
    position: "relative",
    padding: 5,
    top: 5,
  },
  bellIcon: {
    fontSize: 28,
    color: "white",
  },
  badge: {
    position: "absolute",
    top: 0,
    right: 0,
    backgroundColor: "red",
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#0051ff",
  },
  badgeText: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
  },
  balanceCard: {
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    borderWidth: 0.3,
    borderColor: "#ffffff",
    borderRadius: 16,
    padding: 14,
  },
  balanceLabelText: {
    color: "white",
    fontSize: 14,
    opacity: 0.8,
    marginBottom: 5,
  },
  pointsContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginTop: 5,
    marginLeft: 16,
  },
  pointsAmount: {
    color: "white",
    fontSize: 48,
    fontWeight: "900",
    lineHeight: 50,
  },
  uPointsText: {
    color: "white",
    fontSize: 20,
    fontWeight: "500",
    marginLeft: 8,
    lineHeight: 34,
  },
  bodyContainer: {
    paddingTop: 14,
    paddingHorizontal: 24,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    opacity: 0.3,
    padding: 14,
    fontSize: 16,
    marginBottom: 16,
  },
  bodySublabel: {
    fontSize: 20,
    fontWeight: 500,
  },
  quickActionsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
  },
});

export default styles;
