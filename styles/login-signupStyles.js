// styles/login-signupStyles.js

import { StyleSheet } from "react-native";

const BG_Color = "#19191D";
const Card_Color = "#1F1F23";

const authStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG_Color,
  },

  logoArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 20,
  },
  logoCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "#C5C5C5",
    marginBottom: 15,
  },
  appName: {
    fontSize: 24,
    fontWeight: "700",
    color: "#ffffffff",
  },
  tagline: {
    fontSize: 16,
    color: "#b7afafff",
    fontWeight: "400",
  },

  formCard: {
    backgroundColor: Card_Color,
    borderTopLeftRadius: 35,
    borderTopRightRadius: 35,
    paddingHorizontal: 30,
    paddingTop: 30,
    paddingBottom: 20,
    flex: 1,
  },
  welcomeText: {
    fontSize: 32,
    fontWeight: "800",
    color: "#ffffffff",
    marginBottom: 30,
    alignSelf: "center",
  },

  inputLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffffff",
    marginBottom: 8,
    marginTop: 15,
  },
  input: {
    height: 55,
    backgroundColor: "#2A2A2E",
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 16,
    color: "#ffffffff",
    borderWidth: 1,
    borderColor: "#2A2A2E",
  },
  showpassIcon: {
    height: 20,
    width: 20,
    tintColor: "#FFC107",
    marginRight: 5,
  },
  forgotPasswordButton: {
    alignSelf: "flex-end",
    marginTop: 8,
    marginBottom: 20,
  },
  forgotPasswordText: {
    fontSize: 14,
    color: "#FFC107",
    fontWeight: "500",
  },

  loginButton: {
    height: 55,
    backgroundColor: "#FFC107",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#FFC107",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 0,
  },
  loginButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000000ff",
  },

  signupContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 5,
    backgroundColor: Card_Color,
  },
  signupPrompt: {
    fontSize: 15,
    color: "#ffffffff",
    marginRight: 5,
    marginBottom: 30,
  },
  signupLink: {
    fontSize: 15,
    color: "#FFC107",
    fontWeight: "700",
    marginBottom: 30,
  },
  leftarrow: {
    width: 15,
    height: 15,
    marginRight: 5,
    tintColor: "#FFC107",
    alignSelf: "center",
  },
  rightarrow: {
    width: 20,
    height: 20,
    marginLeft: 10,
  },
  errorText: {
    color: "red",
    fontSize: 12,
    marginBottom: -5,
    marginTop: 5,
    marginLeft: 5,
  },
});

export default authStyles;
