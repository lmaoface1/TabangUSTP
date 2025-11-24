import React, { useState } from "react";
import { Tabs, useRouter } from "expo-router";
import { View, Image, Text, TouchableOpacity } from "react-native";
import styles from "../../styles/styles";
import CreateModal from "../../components/createmodal";

export default function Layout() {
  const router = useRouter();

  const [isModalVisible, setIsModalVisible] = useState(false);

  const closeModal = () => setIsModalVisible(false);

  const openOfferTab = () => {
    setIsModalVisible(false);
    router.push("/createpost/offer");
  };

  const openRequestTab = () => {
    setIsModalVisible(false);
    router.push("/createpost/request");
  };

  return (
    <View
      style={{ flex: 1, backgroundColor: styles.container.backgroundColor }}
    >
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: "#FFC107",
          tabBarInactiveTintColor: "#a49c9cff",
          tabBarItemStyle: {
            width: "100%",
            height: "100%",
            justifyContent: "center",
            alignItems: "center",
          },
          tabBarStyle: {
            backgroundColor: "#1F1F23",
            borderTopRightRadius: 15,
            borderTopLeftRadius: 15,
            height: 75,
            borderTopWidth: 0,
            position: "absolute",
          },
          tabBarIconStyle: { marginTop: 7 },
          tabBarLabelStyle: {
            fontSize: 10,
            marginTop: 4,
            fontWeight: "bold",
          },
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
                    ? require("../../assets/tabBarIcons/activehome.png")
                    : require("../../assets/tabBarIcons/home.png")
                }
                style={{ width: 25, height: 25, tintColor: color }}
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
                    ? require("../../assets/tabBarIcons/activebrowse.png")
                    : require("../../assets/tabBarIcons/browse.png")
                }
                style={{
                  width: 27,
                  height: 27,
                  tintColor: color,
                }}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="_modal"
          options={{
            tabBarButton: (props) => (
              <TouchableOpacity
                onPress={() => setIsModalVisible(true)}
                style={{
                  flext: 1,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <View style={styles.createButton}>
                  <Image
                    source={require("../../assets/tabBarIcons/plus.png")}
                    style={{ width: 35, height: 35 }}
                  />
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
                    ? require("../../assets/tabBarIcons/activetransaction.png")
                    : require("../../assets/tabBarIcons/transaction.png")
                }
                style={{ width: 25, height: 25, tintColor: color }}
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
                    ? require("../../assets/tabBarIcons/activeprofile.png")
                    : require("../../assets/tabBarIcons/profile.png")
                }
                style={{ width: 25, height: 25, tintColor: color }}
              />
            ),
          }}
        />
      </Tabs>
      <CreateModal
        visible={isModalVisible}
        onClose={closeModal}
        onPressOffer={openOfferTab}
        onPressRequest={openRequestTab}
      />
    </View>
  );
}
