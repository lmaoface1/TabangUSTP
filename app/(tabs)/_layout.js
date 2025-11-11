import { Tabs } from "expo-router";
import { View, Image, Text, TouchableOpacity } from "react-native";
import styles from "../../styles/styles";

export default function Layout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#ffffffff",
        tabBarInactiveTintColor: "#ffffffff",
        tabBarItemStyle: {
          width: "100%",
          height: "100%",
          justifyContent: "center",
          alignItems: "center",
        },
        tabBarStyle: {
          backgroundColor: "#19191D",
          borderTopRightRadius: 20,
          borderTopLeftRadius: 20,
          height: 62,
          borderTopWidth: 0,
          position: "absolute",
        },
        tabBarIconStyle: {},
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ focused, color }) => (
            <Image
              source={
                focused
                  ? require("../../assets/activehome.png")
                  : require("../../assets/home.png")
              }
              style={{ width: 24, height: 24, tintColor: color }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="browse"
        options={{
          title: "Browse",
          tabBarIcon: ({ focused, color }) => (
            <Image
              source={
                focused
                  ? require("../../assets/browseactive.png")
                  : require("../../assets/browse.png")
              }
              style={{ width: 24, height: 24, tintColor: color }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="createOfReq"
        options={{
          tabBarButton: (props) => (
            <TouchableOpacity
              onPress={() => {}}
              style={{
                flext: 1,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <View style={styles.createButton}>
                <Text style={{ fontSize: 30 }}>+</Text>
              </View>
            </TouchableOpacity>
          ),
        }}
      />
      <Tabs.Screen
        name="transact"
        options={{
          title: "Transcations",
          tabBarIcon: ({ focused, color }) => (
            <Image
              source={
                focused
                  ? require("../../assets/transactionactive.png")
                  : require("../../assets/transaction.png")
              }
              style={{ width: 24, height: 24, tintColor: color }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ focused, color }) => (
            <Image
              source={
                focused
                  ? require("../../assets/profileactive.png")
                  : require("../../assets/profile.png")
              }
              style={{ width: 24, height: 24, tintColor: color }}
            />
          ),
        }}
      />
    </Tabs>
  );
}
