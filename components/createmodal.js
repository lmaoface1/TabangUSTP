import { View, Text, Modal } from "react-native";
import React from "react";

const createmodal = () => {
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={true}
      onRequestClose={onClose}
    ></Modal>
  );
};

export default createmodal;
