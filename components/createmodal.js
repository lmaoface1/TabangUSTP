import React from "react";
import { Modal, View, Text, StyleSheet, TouchableOpacity } from "react-native";

const CreateModal = ({ visible, onClose, onPressOffer, onPressRequest }) => {
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <TouchableOpacity // Outside modal button
        style={styles.centeredView}
        activeOpacity={1} // Prevents opacity change on press
        onPress={onClose} // Allows clicking outside the modal to close it
      >
        <View style={styles.modalView} onStartShouldSetResponder={() => true}>
          <Text style={styles.modalTitle}>What would you like to post?</Text>

          <View style={styles.buttonContainer}>
            <TouchableOpacity //Posting Offer Button
              style={[styles.mainButton, styles.mainButtonColor]}
              onPress={onPressOffer}
            >
              <Text style={styles.buttonText}>Post your Offer</Text>
            </TouchableOpacity>

            <TouchableOpacity //Posting Request Button
              style={[styles.mainButton, styles.mainButtonColor]}
              onPress={onPressRequest}
            >
              <Text style={styles.buttonText}>Post your Request</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalView: {
    margin: 20,
    backgroundColor: "#2A2A2E",
    borderRadius: 16,
    padding: 25,
    alignItems: "center",
    width: "80%",
    shadowColor: "#FFC107",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 10,
  },
  modalTitle: {
    marginBottom: 20,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  buttonContainer: {
    flexDirection: "column",
    width: "100%",
    marginBottom: 10,
  },
  mainButton: {
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 15,
    shadowColor: "#FFC107",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  mainButtonColor: {
    backgroundColor: "#FFC107",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#19191D",
  },
  closeButton: {
    marginTop: 5,
    padding: 10,
  },
  closeButtonText: {
    color: "#ffffffff",
    fontSize: 14,
    fontWeight: "600",
  },
});

export default CreateModal;
