import { StyleSheet } from "react-native";

const requestStyles = StyleSheet.create({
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
  previewContainer: {
    marginTop: 8,
    marginBottom: 24,
  },
  previewLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFC107",
    marginBottom: 12,
  },
  previewCard: {
    backgroundColor: "#2A2A2E",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1.5,
    borderColor: "#3A3A3E",
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFF",
    marginBottom: 6,
  },
  previewSubtitle: {
    fontSize: 14,
    fontWeight: "400",
    color: "#A9A9A9",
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
  },previewContainer: {
  marginTop: 10,
  marginBottom: 20,
},

previewLabel: {
  fontSize: 14,
  fontWeight: '600',
  color: '#FFC107',
  marginBottom: 10,
  textTransform: 'uppercase',
  letterSpacing: 0.5,
},

previewCard: {
  backgroundColor: '#F9F9F9',
  borderRadius: 12,
  padding: 16,
  borderWidth: 1,
  borderColor: '#E0E0E0',
},

previewTitle: {
  fontSize: 18,
  fontWeight: 'bold',
  color: '#19191D',
  marginBottom: 8,
},

previewSubtitle: {
  fontSize: 14,
  color: '#666',
},

submitButtonDisabled: {
  opacity: 0.5,
},
});

export default requestStyles;
