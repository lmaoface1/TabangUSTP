"use client";

import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { TextInput } from "react-native";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
} from "react-native";

// correct relative imports to project-root components and styles folder
import Messages from "../../components/messages.js";
import {
  createTransactStyles,
  getStatusBadgeColor,
  getColors,
} from "../../styles/transactstyle.js";

export default function Transact() {
  const scheme = useColorScheme();
  const colors = getColors(scheme); // picks DARK_PALETTE when scheme === "dark"
  const styles = createTransactStyles(colors);

  const [activeTab, setActiveTab] = useState("pending");
  const [showMessages, setShowMessages] = useState(false);
  const [messageTarget, setMessageTarget] = useState(null);
  const [ratingPopup, setRatingPopup] = useState({
    visible: false,
    id: null,
    rating: 0,
    review: "",
  });

  const providerNames = [
    "John Samblacenio",
    "Jan Mark Torres",
    "James Patrick Olaivar",
    "Von Ivann Lagumabay",
  ];

  const [transactionsState, setTransactionsState] = useState({
    pending: [
      {
        id: 101,
        title: "Math Tutoring Request",
        provider: `with ${providerNames[0]}`,
        description: "User needs help with Calculus homework.",
        status: "Pending",
        icon: "🕐",
      },
    ],
    inProgress: [
      {
        id: 2,
        title: "Graphic Design Help",
        provider: `with ${providerNames[3]}`,
        progress: 60,
        status: "In Progress",
        icon: "⚙️",
      },
    ],
    completed: [
      {
        id: 3,
        title: "Digital Art",
        provider: `with ${providerNames[2]}`,
        completedDate: "Oct 19, 2025",
        credits: "2 Time Credits earned",
        rating: 5,
        review: "Excellent service! James was very helpful and knowledgeable.",
        status: "Completed",
        icon: "✅",
      },
    ],
  });

  const formatDate = (d) => {
    try {
      const options = { month: "short", day: "numeric", year: "numeric" };
      return new Date(d).toLocaleDateString("en-US", options);
    } catch {
      return "";
    }
  };

  const acceptTransaction = (id) => {
    setTransactionsState((prev) => {
      const tx = prev.pending.find((t) => t.id === id);
      if (!tx) return prev;
      const updatedPending = prev.pending.filter((t) => t.id !== id);
      const inProgressTx = {
        ...tx,
        status: "In Progress",
        icon: "⚙️",
        progress: 0, // Start with 0 progress
      };
      return {
        ...prev,
        pending: updatedPending,
        inProgress: [inProgressTx, ...prev.inProgress],
      };
    });
    setActiveTab("inProgress");
  };

  const cancelTransaction = (id) => {
    setTransactionsState((prev) => ({
      ...prev,
      pending: prev.pending.filter((t) => t.id !== id), // Only remove from pending
    }));
  };

  const promptCompleteRating = (id) => {
    setRatingPopup({ visible: true, id, rating: 0 });
  };

  const confirmRatingAndComplete = () => {
    const { id, rating, review } = ratingPopup;
    if (!id) return;

    setTransactionsState((prev) => {
      const tx = prev.inProgress.find((t) => t.id === id);
      if (!tx) return prev;
      const updatedInProgress = prev.inProgress.filter((t) => t.id !== id);
      const completedTx = {
        ...tx,
        completedDate: formatDate(new Date()),
        credits: "1 Time Credit earned",
        rating: rating || 5, // Default to 5 if no rating given
        review: review,
        status: "Completed", // Ensure status is set to Completed
        icon: "✅",
      };
      return {
        ...prev,
        completed: [completedTx, ...prev.completed],
      };
    });

    setRatingPopup({ visible: false, id: null, rating: 0 });
    setActiveTab("completed");
  };

  const allChats = Object.values(transactionsState)
    .flat()
    .map((t) => ({
      id: t.id,
      title: t.title,
      provider: t.provider,
      lastMessage:
        t.description ?? (t.progress ? `${t.progress}% completed` : t.status),
    }));

  const renderStars = (rating) => {
    return (
      <View style={styles.starsContainer}>
        {[...Array(5)].map((_, i) => (
          <Text key={i} style={styles.star}>
            {i < rating ? "⭐" : "☆"}
          </Text>
        ))}
      </View>
    );
  };

  const renderProgressBar = (progress) => {
    return (
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { width: `${progress}%` }]} />
      </View>
    );
  };

  const renderCard = (transaction) => {
    return (
      <View key={transaction.id} style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.titleSection}>
            <Text style={styles.icon}>{transaction.icon}</Text>
            <View>
              <Text style={styles.cardTitle}>{transaction.title}</Text>
              <Text style={styles.provider}>{transaction.provider}</Text>
            </View>
          </View>
          <View
            style={[
              styles.statusBadge,
              getStatusBadgeColor(transaction.status, colors),
            ]}
          >
            <Text style={styles.statusText}>{transaction.status}</Text>
          </View>
        </View>

        {transaction.status === "Pending" && (
          <>
            <Text style={styles.description}>{transaction.description}</Text>
            <View style={styles.buttonContainer}> 
              <TouchableOpacity
                style={styles.acceptButton}
                onPress={() => acceptTransaction(transaction.id)}
              >
                <Text style={styles.acceptButtonText}>Accept</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.messageButton}
                onPress={() => {
                  const providerName = transaction.provider.replace('with ', '');
                  // Create a user object for the Messages component
                  const userObject = { name: providerName };
                  setMessageTarget(userObject);
                  setShowMessages(true);
                }}
              >
                <Text style={styles.messageButtonText}>Message</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButton} // Use the new bordered style
                onPress={() => cancelTransaction(transaction.id)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {transaction.status === "In Progress" && (
          <>
            <Text style={styles.progressLabel}>Progress</Text>
            {renderProgressBar(transaction.progress)}
            <Text style={styles.progressText}>{transaction.progress}%</Text>
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.messageButton}
                onPress={() => {
                  const providerName = transaction.provider.replace('with ', '');
                  // Create a user object for the Messages component
                  const userObject = { name: providerName };
                  setMessageTarget(userObject);
                  setShowMessages(true);
                }}
              >
                <Text style={styles.messageButtonText}>Message</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.completeButton}
                onPress={() => promptCompleteRating(transaction.id)}
              >
                <Text style={styles.completeButtonText}>✓ Mark as Complete</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {transaction.status === "Completed" && (
          <>
            <Text style={styles.completedInfo}>
              Completed on {transaction.completedDate} • {transaction.credits}
            </Text>
            <Text style={styles.ratingLabel}>Rating:</Text>
            {renderStars(transaction.rating)}
            {transaction.review && (
              <View style={styles.reviewContainer}>
                <Text style={styles.reviewLabel}>Your Review:</Text>
                <Text style={styles.reviewText}>{transaction.review}</Text>
              </View>
            )}

          </>
        )}
      </View>
    );
  };

  return ( // Wrap the entire screen content in SafeAreaView
    <SafeAreaView style={styles.container}> 
      <View style={styles.headerWrapper}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Transactions</Text>
        </View>

        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === "pending" && styles.activeTab]}
            onPress={() => setActiveTab("pending")}
          >
            <Text
              style={[styles.tabText, activeTab === "pending" && styles.activeTabText]}
            >
              Pending
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === "inProgress" && styles.activeTab]}
            onPress={() => setActiveTab("inProgress")}
          >
            <Text
              style={[styles.tabText, activeTab === "inProgress" && styles.activeTabText]}
            >
              In progress
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === "completed" && styles.activeTab]}
            onPress={() => setActiveTab("completed")}
          >
            <Text
              style={[styles.tabText, activeTab === "completed" && styles.activeTabText]}
            >
              Complete
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.cardsContainer}> 
        {transactionsState[activeTab].map((transaction) => renderCard(transaction))}
      </ScrollView>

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

      {ratingPopup.visible && (
        <View style={styles.ratingOverlay}>
          <View style={styles.ratingModal}>
            <Text style={styles.ratingTitle}>Rate this transaction</Text>

            <TextInput
              style={styles.reviewInput}
              placeholder="Add a review (optional)"
              placeholderTextColor={colors.textSecondary}
              multiline
              numberOfLines={4}
              value={ratingPopup.review}
              onChangeText={(text) => setRatingPopup((p) => ({ ...p, review: text }))}
            />

            <View style={styles.ratingStarsRow}>
              {[1, 2, 3, 4, 5].map((i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => setRatingPopup((p) => ({ ...p, rating: i }))}
                  style={styles.starTouch}
                >
                  <Text
                    style={[
                      styles.starBig,
                      ratingPopup.rating >= i
                        ? styles.starActive
                        : styles.starInactive,
                    ]}
                  >
                    ★
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.ratingButtons}>
              <TouchableOpacity
                style={styles.cancelRatingBtn}
                onPress={() =>
                  setRatingPopup({ visible: false, id: null, rating: 0 })
                }
              >
                <Text style={styles.cancelRatingText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.submitRatingBtn,
                  ratingPopup.rating === 0 && { opacity: 0.6 },
                ]}
                onPress={confirmRatingAndComplete}
                disabled={ratingPopup.rating === 0}
              >
                <Text style={styles.submitRatingText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}
