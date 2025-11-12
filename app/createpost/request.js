import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import React from "react";
import postStyles from "../../styles/postStyles";

export default function request() {
  return (
    <SafeAreaView style={postStyles.container}>
      <Text style={{ fontSize: 20 }}>THIS IS THE REQUEST TAB</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({});
