"use client";

import React, { useState } from "react";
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
        id: 1,
        title: "Math Tutoring",
        provider: `with ${providerNames[0]}`,
        description: "Waiting for James to confirm availability",
        status: "Pending",
        icon: "🕐",
      },
      {
        id: 4,
        title: "Web Development Course",
        provider: `with ${providerNames[1]}`,
        description: "Awaiting payment confirmation",
        status: "Pending",
        icon: "🕐",
      },
      {
        id: 7,
        title: "Photography Session",
        provider: `with ${providerNames[2]}`,
        description: "Waiting for date confirmation",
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
        status: "In progress",
        icon: "⚙️",
      },
      {
        id: 5,
        title: "Video Editing Project",
        provider: `with ${providerNames[0]}`,
        progress: 35,
        status: "In progress",
        icon: "⚙️",
      },
      {
        id: 8,
        title: "UI/UX Design",
        provider: `with ${providerNames[1]}`,
        progress: 75,
        status: "In progress",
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
        rating: 4,
        status: "Completed",
        icon: "✅",
      },
      {
        id: 6,
        title: "Logo Design",
        provider: `with ${providerNames[3]}`,
        completedDate: "Oct 15, 2025",
        credits: "3 Time Credits earned",
        rating: 5,
        status: "Completed",
        icon: "✅",
      },
      {
        id: 9,
        title: "Content Writing",
        provider: `with ${providerNames[0]}`,
        completedDate: "Oct 10, 2025",
        credits: "1 Time Credit earned",
        rating: 5,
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

  const cancelTransaction = (id) => {
    setTransactionsState((prev) => ({
      ...prev,
      pending: prev.pending.filter((t) => t.id !== id),
    }));
  };

  const promptCompleteRating = (id) => {
    setRatingPopup({ visible: true, id, rating: 0 });
  };

  const confirmRatingAndComplete = () => {
    const { id, rating } = ratingPopup;
    if (!id) return;

    setTransactionsState((prev) => {
      const tx = prev.inProgress.find((t) => t.id === id);
      if (!tx) return prev;
      const updatedInProgress = prev.inProgress.filter((t) => t.id !== id);
      const completedTx = {
        ...tx,
        completedDate: formatDate(new Date()),
        credits: "1 Time Credit earned",
        rating: rating || 5,
        status: "Completed",
        icon: "✅",
      };
      return {
        ...prev,
        inProgress: updatedInProgress,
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
                style={styles.primaryButton}
                onPress={() => {
                  setMessageTarget(transaction.provider);
                  setShowMessages(true);
                }}
              >
                <Text style={styles.buttonText}>Send Message</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => cancelTransaction(transaction.id)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {transaction.status === "In progress" && (
          <>
            <Text style={styles.progressLabel}>Progress</Text>
            {renderProgressBar(transaction.progress)}
            <Text style={styles.progressText}>{transaction.progress}%</Text>
            <TouchableOpacity
              style={styles.completeButton}
              onPress={() => promptCompleteRating(transaction.id)}
            >
              <Text style={styles.completeButtonText}>✓ Mark as Complete</Text>
            </TouchableOpacity>
          </>
        )}

        {transaction.status === "Completed" && (
          <>
            <Text style={styles.completedInfo}>
              Completed on {transaction.completedDate} • {transaction.credits}
            </Text>
            <Text style={styles.ratingLabel}>Rating:</Text>
            {renderStars(transaction.rating)}
          </>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Transactions</Text>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "pending" && styles.activeTab]}
          onPress={() => setActiveTab("pending")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "pending" && styles.activeTabText,
            ]}
          >
            Pending
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "inProgress" && styles.activeTab]}
          onPress={() => setActiveTab("inProgress")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "inProgress" && styles.activeTabText,
            ]}
          >
            In progress
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "completed" && styles.activeTab]}
          onPress={() => setActiveTab("completed")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "completed" && styles.activeTabText,
            ]}
          >
            Complete
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.cardsContainer}>
        {transactionsState[
          activeTab === "inProgress" ? "inProgress" : activeTab
        ].map((transaction) => renderCard(transaction))}
      </ScrollView>

      {showMessages && (
        <Messages
          onClose={() => {
            setShowMessages(false);
            setMessageTarget(null);
          }}
          users={providerNames}
          chats={allChats}
          initialUser={messageTarget}
        />
      )}

      {ratingPopup.visible && (
        <View style={styles.ratingOverlay}>
          <View style={styles.ratingModal}>
            <Text style={styles.ratingTitle}>Rate this transaction</Text>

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
    </View>
  );
}
