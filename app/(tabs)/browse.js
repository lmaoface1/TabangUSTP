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
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import browseStyles from "../../styles/browseStyles";
import { getRequests, deleteRequest } from "../../services/requestService";
import { getOffers, deleteOffer } from "../../services/offerService";
import { supabase } from "../../lib/supabase";
import Messages from "../../components/messages.js";
import UserProfileOverlay from "../../components/UserProfileOverlay.js";

const Browse = () => {
  const { user } = useAuth();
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
  const [deletingId, setDeletingId] = useState(null);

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

    const channel = supabase
      .channel("public:requests_and_offers")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "requests" },
        () => loadData()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "offers" },
        () => loadData()
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, []);

  const loadData = async () => {
    try {
      const [requestsData, offersData] = await Promise.all([
        getRequests(),
        getOffers(),
      ]);

      if (requestsData.data) {
        const transformedRequests = requestsData.data.map((req) => ({
          id: req.id,
          user_id: req.user_id, // Store user_id for ownership check
          title: req.title,
          name: req.profiles?.full_name || "Unknown User",
          description: req.description,
          credits: req.credits,
          avatar:
            req.profiles?.avatar_url || require("../../assets/avatar.jpg"),
          rating: req.profiles?.rating || 0,
          category: req.category,
          time_needed: req.time_needed,
          profileData: req.profiles,
          type: "request",
        }));
        setRequests(transformedRequests);
      }

      if (offersData.data) {
        const transformedOffers = offersData.data.map((offer) => ({
          id: offer.id,
          user_id: offer.user_id, // Store user_id for ownership check
          title: offer.skill_title,
          name: offer.profiles?.full_name || "Unknown User",
          description: offer.description,
          credits: offer.credits,
          avatar:
            offer.profiles?.avatar_url || require("../../assets/avatar.jpg"),
          rating: offer.profiles?.rating || 0,
          category: offer.category,
          time_available: offer.time_available,
          profileData: offer.profiles,
          type: "offer",
        }));
        setOffers(transformedOffers);
      }
    } catch (error) {
      console.error("Error loading data:", error);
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
    requests.forEach((req) => {
      if (req.category) categories.add(req.category);
    });
    offers.forEach((offer) => {
      if (offer.category) categories.add(offer.category);
    });
    return ["All", ...Array.from(categories)];
  }, [requests, offers]);

  const allProviders = useMemo(() => {
    const providers = new Set();
    requests.forEach((req) => {
      if (req.name) providers.add(req.name);
    });
    offers.forEach((offer) => {
      if (offer.name) providers.add(offer.name);
    });
    return Array.from(providers);
  }, [requests, offers]);

  const filteredData = useMemo(() => {
    const data = activeTab === "Requests" ? requests : offers;

    return data.filter((item) => {
      const categoryMatch =
        appliedFilters.categories.length === 0 ||
        appliedFilters.categories.includes("All") ||
        appliedFilters.categories.includes(item.category);

      const itemRating = item.rating || 0;
      const ratingMatch =
        !appliedFilters.minRating || itemRating >= appliedFilters.minRating;

      const providerMatch =
        appliedFilters.providers.length === 0 ||
        appliedFilters.providers.includes(item.name);

      const itemPrice = item.credits || 0;
      const priceMatch =
        itemPrice >= appliedFilters.priceMin &&
        itemPrice <= appliedFilters.priceMax;

      return categoryMatch && ratingMatch && providerMatch && priceMatch;
    });
  }, [activeTab, appliedFilters, requests, offers]);

  // Handle delete button press
  const handleDelete = (item) => {
    const postType = activeTab === "Requests" ? "request" : "offer";

    Alert.alert(
      "Delete Post",
      `Are you sure you want to delete this ${postType}?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              setDeletingId(item.id);

              let result;
              if (activeTab === "Requests") {
                result = await deleteRequest(item.id, user.id);
              } else {
                result = await deleteOffer(item.id, user.id);
              }

              // Check if deletion was successful (either success: true OR error: null)
              if (result.success || (!result.error && result.error === null)) {
                Alert.alert(
                  "Success",
                  `${
                    postType.charAt(0).toUpperCase() + postType.slice(1)
                  } deleted successfully`
                );
                // Reload data
                await loadData();
              } else {
                Alert.alert("Error", result.error || "Failed to delete");
              }
            } catch (error) {
              console.error("Error deleting:", error);
              Alert.alert("Error", "An error occurred while deleting");
            } finally {
              setDeletingId(null);
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  // Handle message button press
  const handleMessagePress = async (item) => {
    if (item.profileData?.id === user?.id) {
      Alert.alert("Oops!", "You cannot message yourself.");
      return;
    }

    // After P2 accepts a request, you would navigate them to the transact screen.
    // For demonstration, I'm adding it here, but you should place this in your "accept" logic.
    // router.push("/(tabs)/transact");

    setMessageTarget({
      id: item.profileData?.id,
      name: item.name,
      avatar_url: item.avatar,
    });
    setShowMessages(true);
  };

  const handleCardPress = (item) => {
    router.push({
      pathname: "/browse/details",
      params: {
        ...item,
        // Pass complex objects as strings
        profileData_bio: item.profileData?.bio,
        profileData_banner_url: item.profileData?.banner_url,
        profileData_id: item.profileData?.id,
      },
    });
  };

  const renderItemCard = ({ item }) => {
    const isOwner = user && item.user_id === user.id;
    const isDeleting = deletingId === item.id;

    return (
      <TouchableOpacity
        style={browseStyles.card}
        onPress={() => handleCardPress(item)}
        disabled={isDeleting}
      >
        <View style={browseStyles.cardContent}>
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              const userForOverlay = {
                id: item.profileData?.id,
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
            <Image
              source={
                typeof item.avatar === "string"
                  ? { uri: item.avatar }
                  : item.avatar
              }
              style={browseStyles.profileImage}
            />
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
                  {item.rating ? item.rating.toFixed(1) : "0.0"}
                </Text>
              </View>
              <View style={browseStyles.creditsBadge}>
                <Text style={browseStyles.creditsText}>
                  {item.credits} U-Points
                </Text>
              </View>
              {isOwner && (
                <TouchableOpacity
                  style={browseStyles.deleteButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    handleDelete(item);
                  }}
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <ActivityIndicator size="small" color="#ef4444" />
                  ) : (
                    <Image
                      source={require("../../assets/mainIcons/trash.png")}
                      style={browseStyles.deleteButtonIcon}
                    />
                  )}
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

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
      setTempSelectedCategories(
        tempSelectedCategories.filter((c) => c !== cat)
      );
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
            <View style={browseStyles.searchIconWrapper}>
              <Image
                source={require("../../assets/mainIcons/search.png")}
                style={browseStyles.searchIcon}
              />
            </View>
            <TextInput
              style={browseStyles.searchInput}
              placeholder="Search requests or offers..."
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
            />
            <TouchableOpacity
              style={browseStyles.filterButton}
              onPress={openFilterModal}
            >
              <Image
                source={require("../../assets/mainIcons/filterIcon.png")}
                style={browseStyles.filterIcon}
              />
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
          </View>
        </View>

        {/* Cards List */}
        <View style={browseStyles.cardsWrapper}>
          {filteredData.length > 0 ? (
            <FlatList
              data={filteredData}
              renderItem={renderItemCard}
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
                          <View
                            style={[
                              browseStyles.checkbox,
                              tempSelectedCategories.includes(category) &&
                                browseStyles.checkboxSelected,
                            ]}
                          />
                          <Text style={browseStyles.checkboxLabel}>
                            {category}
                          </Text>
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
                    <Text style={browseStyles.sectionTitle}>
                      Minimum Rating
                    </Text>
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
                              tempMinRating === r &&
                                browseStyles.ratingOptionSelected,
                            ]}
                            onPress={() =>
                              setTempMinRating(tempMinRating === r ? null : r)
                            }
                          >
                            <Text style={browseStyles.ratingOptionText}>
                              {r}★
                            </Text>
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
                    <Text style={browseStyles.sectionTitle}>
                      Time Credit Cost
                    </Text>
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
                          let n = parseInt(val, 10) || 1;
                          n = Math.max(1, Math.min(n, 20));
                          setTempPriceMin(n);
                        }}
                        maxLength={2}
                      />

                      <Text style={browseStyles.inputLabel}>Max (1–5)</Text>
                      <TextInput
                        style={browseStyles.inputBox}
                        keyboardType="number-pad"
                        value={String(tempPriceMax)}
                        onChangeText={(val) => {
                          let n = parseInt(val, 10);
                          if (isNaN(n)) n = 1;
                          if (n < 1) n = 1;
                          if (n > 20) n = 20;
                          setTempPriceMax(n);
                        }}
                        maxLength={2}
                      />
                    </View>
                  )}
                </View>

                {/* Apply Button */}
                <TouchableOpacity
                  style={browseStyles.applyButton}
                  onPress={applyFilters}
                >
                  <Text style={browseStyles.applyButtonText}>
                    Apply Filters
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </TouchableOpacity>
        </Modal>
      </ScrollView>

      {/* Messages Modal */}
      {messageTarget && (
        <Messages
          visible={showMessages}
          onClose={() => {
            setShowMessages(false);
            setMessageTarget(null);
          }}
          user={messageTarget}
        />
      )}

      {/* User Profile Overlay */}
      <UserProfileOverlay
        visible={profileOverlayVisible}
        onClose={() => setProfileOverlayVisible(false)}
        user={selectedUser}
      />
    </SafeAreaView>
  );
};

export default Browse;
