import { Tabs } from "expo-router";
import { Image } from "react-native";

export default function Layout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#000000ff",
        tabBarInactiveTintColor: "#8E8E93",
        tabBarStyle: {},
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
                  ? require("../assets/activehome.png")
                  : require("../assets/home.png")
              }
              style={{ width: 24, height: 24 }}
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
                  ? require("../assets/browseactive.png")
                  : require("../assets/browse.png")
              }
              style={{ width: 24, height: 24 }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="createOfReq"
        options={{
          title: "Create",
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
                  ? require("../assets/transactionactive.png")
                  : require("../assets/transaction.png")
              }
              style={{ width: 24, height: 24 }}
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
                  ? require("../assets/profileactive.png")
                  : require("../assets/profile.png")
              }
              style={{ width: 24, height: 24 }}
            />
          ),
        }}
      />
    </Tabs>
  );
}
