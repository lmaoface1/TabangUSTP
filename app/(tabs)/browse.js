import React, { useState, useMemo } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  Modal,
} from "react-native";
import browseStyles from "../../styles/browseStyles";
import { requests } from "../../components/requestsData";
import { offers } from "../../components/offersData";

const Browse = () => {
  const [activeTab, setActiveTab] = useState("Requests");
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const allCategories = useMemo(() => {
    const categories = new Set();
    requests.forEach((req) => categories.add(req.title));
    offers.forEach((offer) => categories.add(offer.title));
    return ["All", ...Array.from(categories)];
  }, []);

  const filteredData = useMemo(() => {
    const data = activeTab === "Requests" ? requests : offers;
    if (!selectedCategory || selectedCategory === "All") return data;
    return data.filter((item) => item.title === selectedCategory);
  }, [activeTab, selectedCategory]);

  const renderRequestCard = ({ item }) => (
    <TouchableOpacity style={browseStyles.card}>
      <View style={browseStyles.cardContent}>
        <Image
          source={{ uri: item.avatar }}
          style={browseStyles.profileImage}
        />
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
        {/* Header */}
        <View style={browseStyles.headerWrapper}>
          <View style={browseStyles.header}>
            <Text style={browseStyles.headerTitle}>Browse</Text>
          </View>

          {/* Search Bar */}
          <View style={browseStyles.searchContainer}>
            <TextInput
              style={browseStyles.searchInput}
              placeholder="Search requests or offers..."
              placeholderTextColor="#999"
            />
            <Text style={browseStyles.searchIcon}>🔍</Text>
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

            <TouchableOpacity
              style={browseStyles.filterTab}
              onPress={() => setFilterModalVisible(true)}
            >
              <Text style={browseStyles.filterTabIcon}>▼</Text>
              <Text style={browseStyles.filterTabText}>Filter</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* FlatList */}
        <View style={browseStyles.cardsWrapper}>
          <FlatList
            data={filteredData}
            renderItem={renderRequestCard}
            keyExtractor={(item) => item.id.toString()}
            scrollEnabled={false}
            contentContainerStyle={browseStyles.flatListContent}
          />
        </View>

        {/* Filter Modal */}
        <Modal
          animationType="fade"
          transparent={true}
          visible={filterModalVisible}
          onRequestClose={() => setFilterModalVisible(false)}
        >
          <TouchableOpacity
            style={browseStyles.modalOverlay}
            activeOpacity={1}
            onPressOut={() => setFilterModalVisible(false)}
          >
            <View style={browseStyles.modalContent}>
              <Text style={browseStyles.modalTitle}>Filter by Category</Text>
              <ScrollView>
                {allCategories.map((category, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      browseStyles.modalOption,
                      selectedCategory === category &&
                        browseStyles.modalOptionSelected,
                    ]}
                    onPress={() => {
                      setSelectedCategory(category);
                      setFilterModalVisible(false);
                    }}
                  >
                    <Text
                      style={[
                        browseStyles.modalOptionText,
                        selectedCategory === category &&
                          browseStyles.modalOptionTextSelected,
                      ]}
                    >
                      {category}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </TouchableOpacity>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Browse;
