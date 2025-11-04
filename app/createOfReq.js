import { StyleSheet, Text, View } from "react-native";
import React from "react";

export default function createOfReq() {
  return (
    <View style={styles.container2}>
      <Text style={styles.text}>
        This is for creating Offers and Request for skills!
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container2: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  text: {
    fontSize: 20,
  },
});
