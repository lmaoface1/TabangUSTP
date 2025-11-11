import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
} from "react-native";
import browseStyles from "../../styles/browseStyles";

const Browse = () => {
  const [activeTab, setActiveTab] = useState("Requests");

  const requests = [
    {
      id: 1,
      title: "Math Tutor - Calculus",
      name: "James Olaivar",
      description:
        "Looking for help with calculus concepts. One-on-one session needed this week.",
      credits: 3,
      avatar:
        "https://i.pinimg.com/1200x/7e/ef/a8/7eefa82b619246e1a143b53665053c82.jpg",
    },
    {
      id: 2,
      title: "Website Bug Fix Help",
      name: "Jan Mark Torres",
      description:
        "Need help debugging my HTML/CSS project. Should be quick for experienced developers.",
      credits: 2,
      avatar:
        "https://i.pinimg.com/736x/73/ad/4d/73ad4db69669f0fc6dd5619654b19ef1.jpg",
    },
    {
      id: 3,
      title: "Python Programming Assistance",
      name: "Arabela Colaste",
      description:
        "Looking for someone to help with Python basics and data structures homework.",
      credits: 4,
      avatar:
        "https://i.pinimg.com/736x/dd/d4/8f/ddd48f1b5d91bb92553439ba28ebbecc.jpg",
    },
    {
      id: 4,
      title: "Graphic Design Consultation",
      name: "Von Lagumbay",
      description:
        "Need feedback on my portfolio design. Looking for experienced designer's perspective.",
      credits: 2,
      avatar: "https://i.pravatar.cc/200?img=15",
    },
  ];

  const renderRequestCard = ({ item }) => (
    <TouchableOpacity style={browseStyles.card}>
      <View style={browseStyles.cardContent}>
        {/* Profile Image */}
        <Image
          source={{ uri: item.avatar }}
          style={browseStyles.profileImage}
        />

        {/* Card Info */}
        <View style={browseStyles.cardInfo}>
          <View style={browseStyles.cardHeader}>
            <View style={browseStyles.titleContainer}>
              <Text style={browseStyles.cardTitle}>{item.title}</Text>
              <Text style={browseStyles.cardName}>{item.name}</Text>
            </View>
            <View style={browseStyles.creditsBadge}>
              <Text style={browseStyles.creditsText}>
                {item.credits} credits
              </Text>
            </View>
          </View>
          <Text style={browseStyles.cardDescription}>{item.description}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={browseStyles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}
      >
        {/* Header - Sticky */}
        <View style={browseStyles.headerWrapper}>
          <View style={browseStyles.header}>
            <Text style={browseStyles.headerTitle}>Browse</Text>
            <TouchableOpacity style={browseStyles.addButton}>
              <Text style={browseStyles.addButtonText}>+</Text>
            </TouchableOpacity>
          </View>

          {/* Search Bar */}
          <View style={browseStyles.searchContainer}>
            <Text style={browseStyles.searchIcon}>🔍</Text>
            <TextInput
              style={browseStyles.searchInput}
              placeholder="Search requests or offers..."
              placeholderTextColor="#999"
            />
            <TouchableOpacity style={browseStyles.filterButton}>
              <Text style={browseStyles.filterIcon}>⚙️</Text>
            </TouchableOpacity>
          </View>

          {/* Tabs */}
          <View style={browseStyles.tabsContainer}>
            <TouchableOpacity
              style={[
                browseStyles.tab,
                activeTab === "Requests" && browseStyles.activeTab,
              ]}
              onPress={() => setActiveTab("Requests")}
            >
              <Text
                style={[
                  browseStyles.tabText,
                  activeTab === "Requests" && browseStyles.activeTabText,
                ]}
              >
                Requests
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                browseStyles.tab,
                activeTab === "Offers" && browseStyles.activeTab,
              ]}
              onPress={() => setActiveTab("Offers")}
            >
              <Text
                style={[
                  browseStyles.tabText,
                  activeTab === "Offers" && browseStyles.activeTabText,
                ]}
              >
                Offers
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={browseStyles.filterTab}>
              <Text style={browseStyles.filterTabIcon}>🔽</Text>
              <Text style={browseStyles.filterTabText}>Filter</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* FlatList for Cards Only */}
        <View style={browseStyles.cardsWrapper}>
          <FlatList
            data={requests}
            renderItem={renderRequestCard}
            keyExtractor={(item) => item.id.toString()}
            scrollEnabled={false}
            contentContainerStyle={browseStyles.flatListContent}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Browse;
