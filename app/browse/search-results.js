import React, { useMemo } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet } from "react-native";
import { useLocalSearchParams, Stack } from "expo-router";
import { requests } from "./requestsData";
import { offers } from "./offersData";
import browseStyles from "../../styles/browseStyles"; 

const SearchResultsScreen = () => {
  const { query, tab } = useLocalSearchParams();
  const searchQuery = query ? String(query).toLowerCase() : "";
  const activeTab = tab ? String(tab) : "Requests"; 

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
            <View style={browseStyles.creditsBadge}>
              <Text style={browseStyles.creditsText}>{item.credits} credits</Text>
            </View>
          </View>
          <Text style={browseStyles.cardDescription}>{item.description}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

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
  }, [searchQuery, activeTab]);

  return (
    <SafeAreaView style={browseStyles.container}>
      <Stack.Screen options={{
        headerTitle: `Results for "${query}"`,
        headerTintColor: "#FFFFFF",
        headerStyle: { backgroundColor: "#19191D" },
        headerTitleStyle: { color: "#FFFFFF", fontSize: 20, fontWeight: "700" },
      }} />
      <View style={browseStyles.cardsWrapper}>
        {filteredResults.length > 0 ? (
          <FlatList
            data={filteredResults}
            renderItem={renderCard}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={browseStyles.flatListContent}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <Text style={componentStyles.noResultsText}>No results found for "{query}" in {activeTab}.</Text>
        )}
      </View>
    </SafeAreaView>
  );
};

const componentStyles = StyleSheet.create({
  noResultsText: {
    color: '#9aa4b2',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
});

export default SearchResultsScreen;