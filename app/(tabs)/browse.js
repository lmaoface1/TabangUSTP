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
import { requests } from "../../components/requestsData";
import { offers } from "../../components/offersData";

const Browse = () => {
  const [activeTab, setActiveTab] = useState("Requests");

  const renderRequestCard = ({ item }) => (
    <TouchableOpacity style={browseStyles.card}>
      <View style={browseStyles.cardContent}>
        <Image source={{ uri: item.avatar }} style={browseStyles.profileImage} />
        <View style={browseStyles.cardInfo}>
          <View style={browseStyles.cardHeader}>
            <View style={browseStyles.titleContainer}>
              <Text style={browseStyles.cardTitle}>{item.title}</Text>
              <Text style={browseStyles.cardName}>{item.name}</Text>
            </View>
            <View style={browseStyles.creditsBadge}>
              <Text style={browseStyles.creditsText}>{item.credits} credits</Text>
            </View>
          </View>
          <Text style={browseStyles.cardDescription}>{item.description}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={browseStyles.container}>
      <ScrollView showsVerticalScrollIndicator={false} stickyHeaderIndices={[0]}>
        {/* Header */}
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
              style={[browseStyles.tab, activeTab === "Requests" && browseStyles.activeTab]}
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
              style={[browseStyles.tab, activeTab === "Offers" && browseStyles.activeTab]}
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

        {/* FlatList */}
        <View style={browseStyles.cardsWrapper}>
          <FlatList
            data={activeTab === "Requests" ? requests : offers}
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
