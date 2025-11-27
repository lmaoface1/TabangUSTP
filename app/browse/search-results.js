import React, { useState, useEffect, useMemo } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useLocalSearchParams, Stack } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import { getRequests } from "../../services/requestService";
import { getOffers } from "../../services/offerService";
import { supabase } from "../../lib/supabase";
import browseStyles from "../../styles/browseStyles";
import Messages from "../../components/messages.js";
import UserProfileOverlay from "../../components/UserProfileOverlay.js";

const SearchResultsScreen = () => {
  const { query, tab } = useLocalSearchParams();
  const { user } = useAuth();
  const searchQuery = query ? String(query).toLowerCase() : "";
  const activeTab = tab ? String(tab) : "Requests";

  const [requests, setRequests] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showMessages, setShowMessages] = useState(false);
  const [messageTarget, setMessageTarget] = useState(null);
  const [profileOverlayVisible, setProfileOverlayVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    loadData();

    const channel = supabase
      .channel("public:requests_and_offers:search")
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
        const transformed = requestsData.data.map((req) => ({
          id: req.id,
          title: req.title,
          name: req.profiles?.full_name || "Unknown User",
          description: req.description,
          credits: req.credits,
          avatar: req.profiles?.avatar_url || "https://i.pravatar.cc/200",
          rating: req.profiles?.rating || 0,
          category: req.category,
          profileData: req.profiles,
        }));
        setRequests(transformed);
      }

      if (offersData.data) {
        const transformed = offersData.data.map((offer) => ({
          id: offer.id,
          title: offer.skill_title,
          name: offer.profiles?.full_name || "Unknown User",
          description: offer.description,
          credits: offer.credits,
          avatar: offer.profiles?.avatar_url || "https://i.pravatar.cc/200",
          rating: offer.profiles?.rating || 0,
          category: offer.category,
          profileData: offer.profiles,
        }));
        setOffers(transformed);
      }
    } catch (error) {
      console.error("Error loading data:", error);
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
    return dataToFilter.filter(
      (item) =>
        item.title.toLowerCase().includes(searchQuery) ||
        item.description.toLowerCase().includes(searchQuery) ||
        item.name.toLowerCase().includes(searchQuery)
    );
  }, [searchQuery, activeTab, requests, offers]);

  const handleMessagePress = async (item) => {
    if (item.profileData?.id === user?.id) {
      Alert.alert("Oops!", "You cannot message yourself.");
      return;
    }

    setMessageTarget({
      id: item.profileData?.id,
      name: item.name,
      avatar_url: item.avatar,
    });
    setShowMessages(true);
  };

  const renderCard = ({ item }) => (
    <TouchableOpacity style={browseStyles.card}>
      <View style={browseStyles.cardContent}>
        <TouchableOpacity
          onPress={() => {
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
            source={{ uri: item.avatar }}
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
            <TouchableOpacity
              style={browseStyles.messageButton}
              onPress={() => handleMessagePress(item)}
            >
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
        <Stack.Screen
          options={{
            headerTitle: `Searching...`,
            headerTintColor: "#FFFFFF",
            headerStyle: { backgroundColor: "#19191D" },
          }}
        />
        <View style={browseStyles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFC107" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={browseStyles.container}>
      <Stack.Screen
        options={{
          headerTitle: `Results for "${query}"`,
          headerTintColor: "#FFFFFF",
          headerStyle: { backgroundColor: "#19191D" },
          headerTitleStyle: {
            color: "#FFFFFF",
            fontSize: 18,
            fontWeight: "600",
          },
        }}
      />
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

      <UserProfileOverlay
        visible={profileOverlayVisible}
        onClose={() => setProfileOverlayVisible(false)}
        user={selectedUser}
      />
    </SafeAreaView>
  );
};

export default SearchResultsScreen;
