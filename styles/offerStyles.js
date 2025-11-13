import { StyleSheet } from "react-native";

const offerStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#19191D",
  },
  formContainer: {
    paddingHorizontal: 24,
    paddingTop: 5,
    paddingBottom: 40,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFC107",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#2A2A2E",
    borderWidth: 1.5,
    borderColor: "#3A3A3E",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: "#FFFFFF",
    fontWeight: "400",
  },
  textArea: {
    height: 140,
    paddingTop: 14,
  },
  pickerContainer: {
    backgroundColor: "#2A2A2E",
    borderWidth: 1.5,
    borderColor: "#3A3A3E",
    borderRadius: 12,
    overflow: "hidden",
  },
  picker: {
    height: 50,
    color: "#FFFFFF",
    marginHorizontal: 8,
  },
  toggleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#2A2A2E",
    borderRadius: 12,
    padding: 18,
    marginBottom: 32,
    borderWidth: 1.5,
    borderColor: "#3A3A3E",
  },
  toggleLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFC107",
  },
  submitButton: {
    backgroundColor: "#FFC107",
    borderRadius: 12,
    paddingVertical: 18,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#FFC107",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#19191D",
  },
});

export default offerStyles;
