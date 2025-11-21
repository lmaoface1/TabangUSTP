import React, { useState, useEffect, useMemo } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  Image, 
  StyleSheet,
  ActivityIndicator 
} from "react-native";
import { useLocalSearchParams, Stack } from "expo-router";
import { getRequests } from "../../services/requestService";
import { getOffers } from "../../services/offerService";
import browseStyles from "../../styles/browseStyles";

const SearchResultsScreen = () => {
  const { query, tab } = useLocalSearchParams();
  const searchQuery = query ? String(query).toLowerCase() : "";
  const activeTab = tab ? String(tab) : "Requests";

  const [requests, setRequests] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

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
        const transformed = requestsData.data.map(req => ({
          id: req.id,
          title: req.title,
          name: req.profiles?.full_name || 'Unknown User',
          description: req.description,
          credits: req.credits,
          avatar: req.profiles?.avatar_url || 'https://i.pravatar.cc/200',
          rating: req.profiles?.rating || 0,
          category: req.category,
        }));
        setRequests(transformed);
      }

      if (offersData.data) {
        const transformed = offersData.data.map(offer => ({
          id: offer.id,
          title: offer.skill_title,
          name: offer.profiles?.full_name || 'Unknown User',
          description: offer.description,
          credits: offer.credits,
          avatar: offer.profiles?.avatar_url || 'https://i.pravatar.cc/200',
          rating: offer.profiles?.rating || 0,
          category: offer.category,
        }));
        setOffers(transformed);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredResults = useMemo(() => {
    let dataToFilter = [];
    if (activeTab === "All") {
      dataToFilter = [...requests, ...offers];
    } else {
      dataToFilter = activeTab === "Requests" ? requests : offers;
    }
    if (!searchQuery) {
      return dataToFilter;
    }
    return dataToFilter.filter(item =>
      item.title.toLowerCase().includes(searchQuery) ||
      item.description.toLowerCase().includes(searchQuery) ||
      item.name.toLowerCase().includes(searchQuery)
    );
  }, [searchQuery, activeTab, requests, offers]);

  const renderCard = ({ item }) => (
    <TouchableOpacity style={browseStyles.card}>
      <View style={browseStyles.cardContent}>
        <Image source={{ uri: item.avatar }} style={browseStyles.profileImage} />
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
            <TouchableOpacity style={browseStyles.messageButton}>
              <Text style={browseStyles.messageButtonText}>Message</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={browseStyles.container}>
        <Stack.Screen options={{
          headerTitle: `Searching...`,
          headerTintColor: "#FFFFFF",
          headerStyle: { backgroundColor: "#19191D" },
        }} />
        <View style={browseStyles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFC107" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={browseStyles.container}>
      <Stack.Screen options={{
        headerTitle: `Results for "${query}"`,
        headerTintColor: "#FFFFFF",
        headerStyle: { backgroundColor: "#19191D" },
        headerTitleStyle: { color: "#FFFFFF", fontSize: 18, fontWeight: "600" },
      }} />
      <View style={browseStyles.cardsWrapper}>
        {filteredResults.length > 0 ? (
          <FlatList
            data={filteredResults}
            renderItem={renderCard}
            keyExtractor={(item) => `${item.id}-${item.title}`}
            contentContainerStyle={browseStyles.flatListContent}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View style={browseStyles.emptyContainer}>
            <Text style={browseStyles.emptyIcon}>🔍</Text>
            <Text style={browseStyles.emptyText}>No results found</Text>
            <Text style={browseStyles.emptySubtext}>
              Try a different search term
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

export default SearchResultsScreen;