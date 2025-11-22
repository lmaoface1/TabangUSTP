import { StyleSheet } from "react-native";

const settingStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#19191D",
  },
  headerText: {
    color: "#FFFFFF",
    fontSize: 20,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  mainButton: {
    padding: 15,
    paddingHorizontal: 25,
    borderRadius: 15,
    height: 55,
    width: "85%",
    marginBottom: 20,
    justifyContent: "center",
    alignSelf: "center",
  },
  mainButtonColor: {
    backgroundColor: "#FFC107",
  },
  buttonText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000000ff",
  },
});

export default settingStyles;
