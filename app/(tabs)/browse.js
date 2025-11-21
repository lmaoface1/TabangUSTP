import React, { useState, useMemo, useEffect } from "react";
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
  Keyboard,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import browseStyles from "../../styles/browseStyles";
import { getRequests } from "../../services/requestService";
import { getOffers } from "../../services/offerService";
import Messages from "../../components/messages.js";
import UserProfileOverlay from "../../components/UserProfileOverlay.js";

const Browse = () => {
  const [activeTab, setActiveTab] = useState("Requests");
  const router = useRouter();
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  // Messaging states
  const [showMessages, setShowMessages] = useState(false);
  const [messageTarget, setMessageTarget] = useState(null);

  // Profile Overlay states
  const [profileOverlayVisible, setProfileOverlayVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Data states
  const [requests, setRequests] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Filter states
  const [tempSelectedCategories, setTempSelectedCategories] = useState([]);
  const [tempMinRating, setTempMinRating] = useState(null);
  const [tempSelectedProviders, setTempSelectedProviders] = useState([]);
  const [tempPriceMin, setTempPriceMin] = useState(1);
  const [tempPriceMax, setTempPriceMax] = useState(20);

  const [appliedFilters, setAppliedFilters] = useState({
    categories: [],
    minRating: null,
    providers: [],
    priceMin: 1,
    priceMax: 20,
  });

  const [openSections, setOpenSections] = useState({
    categories: true,
    rating: true,
    provider: true,
    timeCost: true,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [requestsData, offersData] = await Promise.all([
        getRequests(),
        getOffers()
      ]);

      if (requestsData.data) {
        // Transform data to match expected format
        const transformedRequests = requestsData.data.map(req => ({
          id: req.id,
          title: req.title,
          name: req.profiles?.full_name || 'Unknown User',
          description: req.description,
          credits: req.credits,
          avatar: req.profiles?.avatar_url || 'https://i.pravatar.cc/200',
          rating: req.profiles?.rating || 0,
          category: req.category,
          profileData: req.profiles, // Pass the full profile object
        }));
        setRequests(transformedRequests);
      }

      if (offersData.data) {
        const transformedOffers = offersData.data.map(offer => ({
          id: offer.id,
          title: offer.skill_title,
          name: offer.profiles?.full_name || 'Unknown User',
          description: offer.description,
          credits: offer.credits,
          avatar: offer.profiles?.avatar_url || 'https://i.pravatar.cc/200',
          rating: offer.profiles?.rating || 0,
          category: offer.category,
          profileData: offer.profiles, // Pass the full profile object
        }));
        setOffers(transformedOffers);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const toggleSection = (key) => {
    setOpenSections((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const allCategories = useMemo(() => {
    const categories = new Set();
    requests.forEach((req) => categories.add(req.category));
    offers.forEach((offer) => categories.add(offer.category));
    return ["All", ...Array.from(categories)];
  }, [requests, offers]);

const allProviders = useMemo(() => {
  const p = new Set();
  requests.forEach((r) => p.add(r.name));
  offers.forEach((o) => p.add(o.name));  
  return Array.from(p);
}, [requests, offers]);

  const allChats = useMemo(() => {
    return [...requests, ...offers].map((item) => ({
      id: item.id,
      title: item.title,
      provider: item.name,
      lastMessage: item.description,
    }));
  }, [requests, offers]);


  const filteredData = useMemo(() => {
    const data = activeTab === "Requests" ? requests : offers; // Start with data based on active tab

    return data.filter((item) => {
      // Apply category filter
      const categoryMatch =
        appliedFilters.categories.length === 0 ||
        appliedFilters.categories.includes("All") ||
        appliedFilters.categories.includes(item.category);

      // Apply rating filter
      const itemRating = item.rating || 0;
      const ratingMatch =
        !appliedFilters.minRating || itemRating >= appliedFilters.minRating;

      const providerMatch =
        appliedFilters.providers.length === 0 ||
        appliedFilters.providers.includes(item.name);

      // Apply price (credits) filter
      const itemPrice = item.credits || 0;
      const priceMatch =
        itemPrice >= appliedFilters.priceMin &&
        itemPrice <= appliedFilters.priceMax;

      return categoryMatch && ratingMatch && providerMatch && priceMatch;
    });
  }, [activeTab, appliedFilters, requests, offers]);

  const renderItemCard = ({ item }) => (
    <TouchableOpacity style={browseStyles.card}>
      <View style={browseStyles.cardContent}>
        <TouchableOpacity
          onPress={() => {
            // Use the full profile data passed with the item
            const userForOverlay = {
              name: item.name,
              avatar: item.avatar,
              rating: item.rating,
              bio: item.profileData?.bio,
              banner_url: item.profileData?.banner_url,
            };
            setSelectedUser(userForOverlay);
            setProfileOverlayVisible(true);
          }}
        >
          <Image source={{ uri: item.avatar }} style={browseStyles.profileImage} />
        </TouchableOpacity>
        <View style={browseStyles.cardInfo}>
          <View style={browseStyles.cardHeader}>
            <View style={browseStyles.titleContainer}>
              <Text style={browseStyles.cardTitle}>{item.title}</Text>
              <Text style={browseStyles.cardName}>{item.name}</Text>
            </View>
            <View style={browseStyles.categoryBadge}>
              <Text style={browseStyles.categoryText}>{item.category}</Text>
            </View>
          </View>
          <Text style={browseStyles.cardDescription} numberOfLines={2}>
            {item.description}
          </Text>
          <View style={browseStyles.cardFooter}>
            <View style={browseStyles.ratingContainer}>
              <Text style={browseStyles.ratingStar}>★</Text>
              <Text style={browseStyles.ratingText}>
                {item.rating ? item.rating.toFixed(1) : '0.0'}
              </Text>
            </View>
            <View style={browseStyles.creditsBadge}>
              <Text style={browseStyles.creditsText}>{item.credits} U-Points</Text>
            </View>
            <TouchableOpacity 
              style={browseStyles.messageButton}
              onPress={() => {
                setMessageTarget(item.name);
                setShowMessages(true);
              }}
            >
              <Text style={browseStyles.messageButtonText}>Message</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const handleSearch = () => {
    if (searchQuery.trim()) {
      router.push({
        pathname: "/browse/search-results",
        params: { query: searchQuery, tab: activeTab },
      });
      Keyboard.dismiss();
      setSearchQuery("");
    }
  };

  const toggleTempCategory = (cat) => {
    if (tempSelectedCategories.includes(cat)) {
      setTempSelectedCategories(tempSelectedCategories.filter((c) => c !== cat));
    } else {
      setTempSelectedCategories([...tempSelectedCategories, cat]);
    }
  };

  const toggleTempProvider = (name) => {
    if (tempSelectedProviders.includes(name)) {
      setTempSelectedProviders(tempSelectedProviders.filter((p) => p !== name));
    } else {
      setTempSelectedProviders([...tempSelectedProviders, name]);
    }
  };

  const applyFilters = () => {
    setAppliedFilters({
      categories: tempSelectedCategories,
      minRating: tempMinRating,
      providers: tempSelectedProviders,
      priceMin: tempPriceMin,
      priceMax: tempPriceMax,
    });
    setFilterModalVisible(false);
  };

  const openFilterModal = () => {
    setTempSelectedCategories(appliedFilters.categories || []);
    setTempMinRating(appliedFilters.minRating || null);
    setTempSelectedProviders(appliedFilters.providers || []);
    setTempPriceMin(appliedFilters.priceMin ?? 1);
    setTempPriceMax(appliedFilters.priceMax ?? 20);
    setFilterModalVisible(true);
  };

  if (loading) {
    return (
      <SafeAreaView style={browseStyles.container}>
        <View style={browseStyles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFC107" />
          <Text style={browseStyles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={browseStyles.container}>
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        stickyHeaderIndices={[0]}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor="#FFC107"
          />
        }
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
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
            />
            <TouchableOpacity style={browseStyles.filterButton} onPress={openFilterModal}>
              <Text style={browseStyles.filterIcon}>⚙</Text>
            </TouchableOpacity>
          </View>

          {/* Tabs */}
          <View style={browseStyles.tabsContainer}>
            <TouchableOpacity
              style={[browseStyles.tab, activeTab === "Requests" && browseStyles.activeTab]}
              onPress={() => setActiveTab("Requests")}
            >
              <Text style={[browseStyles.tabText, activeTab === "Requests" && browseStyles.activeTabText]}>
                Requests
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[browseStyles.tab, activeTab === "Offers" && browseStyles.activeTab]}
              onPress={() => setActiveTab("Offers")}
            >
              <Text style={[browseStyles.tabText, activeTab === "Offers" && browseStyles.activeTabText]}>
                Offers
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={browseStyles.filterTab} onPress={openFilterModal}>
              <Text style={browseStyles.filterTabIcon}>▼</Text>
              <Text style={browseStyles.filterTabText}>Filter</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Cards List */}
        <View style={browseStyles.cardsWrapper}>
          {filteredData.length > 0 ? (
            <FlatList
              data={filteredData} // Use the filtered data
              renderItem={renderItemCard} // Use the renamed render function
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              contentContainerStyle={browseStyles.flatListContent}
            />
          ) : (
            <View style={browseStyles.emptyContainer}>
              <Text style={browseStyles.emptyIcon}>📭</Text>
              <Text style={browseStyles.emptyText}>
                No {activeTab.toLowerCase()} found
              </Text>
              <Text style={browseStyles.emptySubtext}>
                Be the first to post one!
              </Text>
            </View>
          )}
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
            <View style={browseStyles.filterModalContent}>
              <View style={browseStyles.modalHeader}>
                <Text style={browseStyles.modalTitle}>Filters</Text>
                <TouchableOpacity onPress={() => setFilterModalVisible(false)}>
                  <Text style={browseStyles.modalClose}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Categories Section */}
                <View style={browseStyles.sectionWrapper}>
                  <TouchableOpacity 
                    style={browseStyles.sectionHeader} 
                    onPress={() => toggleSection("categories")}
                  >
                    <Text style={browseStyles.sectionTitle}>Categories</Text>
                    <Text style={browseStyles.sectionArrow}>
                      {openSections.categories ? "▲" : "▼"}
                    </Text>
                  </TouchableOpacity>

                  {openSections.categories && (
                    <View style={browseStyles.sectionContent}>
                      {allCategories.map((category, index) => (
                        <TouchableOpacity 
                          key={index} 
                          style={browseStyles.checkboxRow} 
                          onPress={() => toggleTempCategory(category)}
                        >
                          <View style={[
                            browseStyles.checkbox, 
                            tempSelectedCategories.includes(category) && browseStyles.checkboxSelected
                          ]} />
                          <Text style={browseStyles.checkboxLabel}>{category}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>

                {/* Minimum Rating Section */}
                <View style={browseStyles.sectionWrapper}>
                  <TouchableOpacity 
                    style={browseStyles.sectionHeader} 
                    onPress={() => toggleSection("rating")}
                  >
                    <Text style={browseStyles.sectionTitle}>Minimum Rating</Text>
                    <Text style={browseStyles.sectionArrow}>
                      {openSections.rating ? "▲" : "▼"}
                    </Text>
                  </TouchableOpacity>

                  {openSections.rating && (
                    <View style={browseStyles.sectionContent}>
                      <View style={browseStyles.ratingRow}>
                        {[1, 2, 3, 4, 5].map((r) => (
                          <TouchableOpacity
                            key={r}
                            style={[
                              browseStyles.ratingOption, 
                              tempMinRating === r && browseStyles.ratingOptionSelected
                            ]}
                            onPress={() => setTempMinRating(tempMinRating === r ? null : r)}
                          >
                            <Text style={browseStyles.ratingOptionText}>{r}★</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  )}
                </View>

                {/* Time Credit Cost Section */}
                <View style={browseStyles.sectionWrapper}>
                  <TouchableOpacity 
                    style={browseStyles.sectionHeader} 
                    onPress={() => toggleSection("timeCost")}
                  >
                    <Text style={browseStyles.sectionTitle}>Time Credit Cost</Text>
                    <Text style={browseStyles.sectionArrow}>
                      {openSections.timeCost ? "▲" : "▼"}
                    </Text>
                  </TouchableOpacity>

                  {openSections.timeCost && (
                    <View style={browseStyles.sectionContent}>
                      <Text style={browseStyles.inputLabel}>Min (1–5)</Text>
                      <TextInput
                        style={browseStyles.inputBox}
                        keyboardType="number-pad"
                        value={String(tempPriceMin)}
                        onChangeText={(val) => {
                          let n = parseInt(val, 10) || 1; // Default to 1 if NaN
                          n = Math.max(1, Math.min(n, 20)); // Ensure between 1 and 20
                          setTempPriceMin(n);
                        }}
                        maxLength={2} // Max 2 digits for 1-20
                      />

                      <Text style={browseStyles.inputLabel}>Max (1–5)</Text>
                      <TextInput
                        // Assuming max credits is 20 based on initial state
                        style={browseStyles.inputBox}
                        keyboardType="number-pad"
                        value={String(tempPriceMax)}
                        onChangeText={(val) => {
                          let n = parseInt(val, 10);
                          if (isNaN(n)) n = 1;
                          if (n < 1) n = 1;
                          if (n > 20) n = 20; // Assuming max credits is 20
                          setTempPriceMax(n);
                        }}
                        maxLength={2}
                      />
                    </View>
                  )}
                </View>

                {/* Apply Button */}
                <TouchableOpacity style={browseStyles.applyButton} onPress={applyFilters}>
                  <Text style={browseStyles.applyButtonText}>Apply Filters</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* Messages Modal */}
        {showMessages && (
          <Messages
            onClose={() => {
              setShowMessages(false);
              setMessageTarget(null);
            }}
            users={allProviders}
            chats={allChats}
            initialUser={messageTarget}
          />
        )}

        {/* User Profile Overlay */}
        <UserProfileOverlay
          visible={profileOverlayVisible}
          onClose={() => setProfileOverlayVisible(false)}
          user={selectedUser}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

export default Browse;