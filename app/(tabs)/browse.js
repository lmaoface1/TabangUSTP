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

  // --- NEW filter-specific states (only used inside modal / appliedFilters) ---
  const [tempSelectedCategories, setTempSelectedCategories] = useState([]); // checkboxes in modal
  const [tempMinRating, setTempMinRating] = useState(null);
  const [tempSelectedProviders, setTempSelectedProviders] = useState([]);
  // Time Credit Cost defaults per your request (min = 1, max = 20)
  const [tempPriceMin, setTempPriceMin] = useState(1);
  const [tempPriceMax, setTempPriceMax] = useState(20);

  const [appliedFilters, setAppliedFilters] = useState({
    categories: [],
    minRating: null,
    providers: [],
    priceMin: 1,
    priceMax: 20,
  });

  // Collapsible control for modal sections (categories, rating, provider, timeCost)
  const [openSections, setOpenSections] = useState({
    categories: true,
    rating: true,
    provider: true,
    timeCost: true,
  });

  const toggleSection = (key) => {
    setOpenSections((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // used before (keeps your original logic accessible)
  const allCategories = useMemo(() => {
    const categories = new Set();
    requests.forEach((req) => categories.add(req.title));
    offers.forEach((offer) => categories.add(offer.title));
    return ["All", ...Array.from(categories)];
  }, []);

  // derive provider list for modal (unique names)
  const allProviders = useMemo(() => {
    const p = new Set();
    requests.forEach((r) => p.add(r.name));
    offers.forEach((o) => p.add(o.name));
    return Array.from(p);
  }, []);

  // Filtering logic: uses appliedFilters when set, otherwise falls back to selectedCategory (original simple behavior)
  const filteredData = useMemo(() => {
    const data = activeTab === "Requests" ? requests : offers;

    // if no applied filters (default) behave like original: single selectedCategory or all
    const usingApplied = Boolean(
      appliedFilters &&
        ((appliedFilters.categories && appliedFilters.categories.length > 0) ||
          appliedFilters.minRating ||
          (appliedFilters.providers && appliedFilters.providers.length > 0) ||
          appliedFilters.priceMin !== 1 ||
          appliedFilters.priceMax !== 20)
    );

    if (!usingApplied) {
      if (!selectedCategory || selectedCategory === "All") return data;
      return data.filter((item) => item.title === selectedCategory);
    }

    // Apply filters
    return data.filter((item) => {
      // category check
      const categoryMatch =
        appliedFilters.categories.length === 0 ||
        appliedFilters.categories.includes("All") ||
        appliedFilters.categories.includes(item.title);

      // rating (items may not have rating; fallback to 0)
      const itemRating = item.rating || 0;
      const ratingMatch =
        !appliedFilters.minRating || itemRating >= appliedFilters.minRating;

      // provider
      const providerMatch =
        appliedFilters.providers.length === 0 ||
        appliedFilters.providers.includes(item.name);

      // time credit cost vs credits (use credits as price proxy)
      const itemPrice = item.credits || 0;
      const priceMatch =
        itemPrice >= appliedFilters.priceMin &&
        itemPrice <= appliedFilters.priceMax;

      return categoryMatch && ratingMatch && providerMatch && priceMatch;
    });
  }, [activeTab, selectedCategory, appliedFilters]);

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

  // Helper toggles for modal temporary selections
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

  // When user presses Apply in modal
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

  // Reset temp values when opening modal to reflect current appliedFilters
  const openFilterModal = () => {
    setTempSelectedCategories(appliedFilters.categories || []);
    setTempMinRating(appliedFilters.minRating || null);
    setTempSelectedProviders(appliedFilters.providers || []);
    setTempPriceMin(appliedFilters.priceMin ?? 1);
    setTempPriceMax(appliedFilters.priceMax ?? 20);
    setFilterModalVisible(true);
  };

  return (
    <SafeAreaView style={browseStyles.container}>
      <ScrollView showsVerticalScrollIndicator={false} stickyHeaderIndices={[0]}>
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
        <Modal animationType="fade" transparent={true} visible={filterModalVisible} onRequestClose={() => setFilterModalVisible(false)}>
          <TouchableOpacity style={browseStyles.modalOverlay} activeOpacity={1} onPressOut={() => setFilterModalVisible(false)}>
            <View style={browseStyles.filterModalContent}>
              <Text style={browseStyles.modalTitle}>Filters</Text>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Categories Section */}
                <View style={browseStyles.sectionWrapper}>
                  <TouchableOpacity style={browseStyles.sectionHeader} onPress={() => toggleSection("categories")}>
                    <Text style={browseStyles.sectionTitle}>Categories</Text>
                    <Text style={browseStyles.sectionArrow}>{openSections.categories ? "▲" : "▼"}</Text>
                  </TouchableOpacity>

                  {openSections.categories && (
                    <View style={browseStyles.sectionContent}>
                      {allCategories.map((category, index) => (
                        <TouchableOpacity key={index} style={browseStyles.checkboxRow} onPress={() => toggleTempCategory(category)}>
                          <View style={[browseStyles.checkbox, tempSelectedCategories.includes(category) && browseStyles.checkboxSelected]} />
                          <Text style={browseStyles.checkboxLabel}>{category}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>

                {/* Minimum Rating Section */}
                <View style={browseStyles.sectionWrapper}>
                  <TouchableOpacity style={browseStyles.sectionHeader} onPress={() => toggleSection("rating")}>
                    <Text style={browseStyles.sectionTitle}>Minimum Rating</Text>
                    <Text style={browseStyles.sectionArrow}>{openSections.rating ? "▲" : "▼"}</Text>
                  </TouchableOpacity>

                  {openSections.rating && (
                    <View style={browseStyles.sectionContent}>
                      <View style={browseStyles.ratingRow}>
                        {[1, 2, 3, 4, 5].map((r) => (
                          <TouchableOpacity
                            key={r}
                            style={[browseStyles.ratingOption, tempMinRating === r && browseStyles.ratingOptionSelected]}
                            onPress={() => setTempMinRating(tempMinRating === r ? null : r)}
                          >
                            <Text style={browseStyles.ratingText}>{r}★</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  )}
                </View>

                {/* Service Provider Section */}
                <View style={browseStyles.sectionWrapper}>
                  <TouchableOpacity style={browseStyles.sectionHeader} onPress={() => toggleSection("provider")}>
                    <Text style={browseStyles.sectionTitle}>Service Provider</Text>
                    <Text style={browseStyles.sectionArrow}>{openSections.provider ? "▲" : "▼"}</Text>
                  </TouchableOpacity>

                  {openSections.provider && (
                    <View style={browseStyles.sectionContent}>
                      {allProviders.map((p) => (
                        <TouchableOpacity
                          key={p}
                          style={[browseStyles.providerRow, tempSelectedProviders.includes(p) && browseStyles.providerSelected]}
                          onPress={() => toggleTempProvider(p)}
                        >
                          <Text style={browseStyles.providerName}>{p}</Text>
                          <Text style={browseStyles.providerRating}>★</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>

                {/* Time Credit Cost Section (replaces Price Range) */}
                <View style={browseStyles.sectionWrapper}>
                  <TouchableOpacity style={browseStyles.sectionHeader} onPress={() => toggleSection("timeCost")}>
                    <Text style={browseStyles.sectionTitle}>Time Credit Cost</Text>
                    <Text style={browseStyles.sectionArrow}>{openSections.timeCost ? "▲" : "▼"}</Text>
                  </TouchableOpacity>

                  {openSections.timeCost && (
                    <View style={browseStyles.sectionContent}>
                      <Text style={browseStyles.inputLabel}>Min (1–20)</Text>
                      <TextInput
                        style={browseStyles.inputBox}
                        keyboardType="number-pad"
                        value={String(tempPriceMin)}
                        onChangeText={(val) => {
                          // parse integer, clamp between 1 and 20
                          let n = parseInt(val, 10);
                          if (isNaN(n)) n = 1;
                          if (n < 1) n = 1;
                          if (n > 20) n = 20;
                          // Option B: auto-correct max if min > max
                          // if (n > tempPriceMax) setTempPriceMax(n);
                          setTempPriceMin(n);
                        }}
                      />

                      <Text style={browseStyles.inputLabel}>Max (1–20)</Text>
                      <TextInput
                        style={browseStyles.inputBox}
                        keyboardType="number-pad"
                        value={String(tempPriceMax)}
                        onChangeText={(val) => {
                          let n = parseInt(val, 10);
                          if (isNaN(n)) n = 1;
                          if (n < 1) n = 1;
                          if (n > 20) n = 20;
                          // Option B: auto-correct min if max < min
                          // if (n < tempPriceMin) setTempPriceMin(n);
                          setTempPriceMax(n);
                        }}
                      />
                    </View>
                  )}
                </View>

                {/* APPLY BUTTON */}
                <TouchableOpacity style={browseStyles.applyButton} onPress={applyFilters}>
                  <Text style={browseStyles.applyButtonText}>Apply Filters</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </TouchableOpacity>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Browse;
