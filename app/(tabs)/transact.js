import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
  Image,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";
import Messages from "../../components/messages.js";
import {
  createTransactStyles,
  getStatusBadgeColor,
  getColors,
} from "../../styles/transactstyle.js";
import {
  getTransactions,
  acceptTransaction,
  cancelTransaction,
  completeTransaction,
  rateTransaction,
  updateProgress,
  calculateProgress,
} from "../../services/transactionService";
import { supabase } from "../../lib/supabase";

export default function Transact() {
  const scheme = useColorScheme();
  const colors = getColors(scheme);
  const styles = createTransactStyles(colors);
  const router = useRouter();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showMessages, setShowMessages] = useState(false);
  const [messageTarget, setMessageTarget] = useState(null);

  // Track which transaction is being processed to prevent double-taps
  const [completingTx, setCompletingTx] = useState(null);
  const [acceptingTx, setAcceptingTx] = useState(null);
  const [cancellingTx, setDeclingTx] = useState(null);

  const [ratingPopup, setRatingPopup] = useState({
    visible: false,
    transactionId: null,
    providerId: null,
    rating: 0,
    review: "",
  });

  const [transactions, setTransactions] = useState({
    pending: [],
    inProgress: [],
    completed: [],
  });

  useEffect(() => {
    if (user) {
      loadTransactions();
    }

    const channel = supabase
      .channel("public:transactions")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "transactions" },
        () => loadTransactions()
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [user]);

  // Auto-update progress for in-progress transactions
  useEffect(() => {
    const interval = setInterval(() => {
      setTransactions((prev) => ({
        ...prev,
        inProgress: prev.inProgress.map((tx) => ({
          ...tx,
          progress: tx.isProvider
            ? tx.progress // Provider controls progress manually
            : calculateProgress(tx.started_at, tx.time_duration), // Auto-calculate for requester view
        })),
      }));
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const loadTransactions = async () => {
    try {
      const { data, error } = await getTransactions();

      if (error) {
        console.error("Error loading transactions:", error);
        return;
      }

      const pending = [];
      const inProgress = [];
      const completed = [];

      data?.forEach((tx) => {
        // Determine user's role in this transaction
        const isRequester = tx.requester_id === user?.id;
        const isProvider = tx.provider_id === user?.id;

        // Get the other person's info
        const otherUser = isRequester ? tx.provider : tx.requester;
        const otherUserId = isRequester ? tx.provider_id : tx.requester_id;

        const transformedTx = {
          id: tx.id,
          title: tx.title,
          description: tx.description,
          // Show who you're transacting with
          otherUserName: otherUser?.full_name || "Unknown",
          otherUserAvatar: otherUser?.avatar_url,
          otherUserId: otherUserId,
          // Role flags
          isRequester,
          isProvider,
          // Transaction details
          status: tx.status,
          progress:
            tx.status === "in_progress"
              ? calculateProgress(tx.started_at, tx.time_duration)
              : tx.progress,
          time_duration: tx.time_duration,
          credits: tx.credits,
          started_at: tx.started_at,
          completed_at: tx.completed_at,
          created_at: tx.created_at,
          icon: getStatusIcon(tx.status),
          // Rating info
          rating: tx.ratings?.[0]?.rating || null,
          review: tx.ratings?.[0]?.review || null,
          hasRated: tx.ratings?.some((r) => r.rater_id === user?.id),
          // For provider to rate requester or vice versa
          provider_id: tx.provider_id,
          requester_id: tx.requester_id,
        };

        switch (tx.status) {
          case "pending":
            pending.push(transformedTx);
            break;
          case "in_progress":
            inProgress.push(transformedTx);
            break;
          case "completed":
            completed.push(transformedTx);
            break;
        }
      });

      setTransactions({ pending, inProgress, completed });
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return "🕐";
      case "in_progress":
        return "⚙️";
      case "completed":
        return "✅";
      case "cancelled":
        return "❌";
      default:
        return "📋";
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadTransactions();
  };

  // PROVIDER ACTION: Accept transaction
  const handleAccept = async (transactionId) => {
    if (acceptingTx === transactionId) return; // Prevent double-tap

    Alert.alert(
      "Accept Transaction",
      "Are you sure you want to accept this request? You will be committed to providing this service.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Accept",
          onPress: async () => {
            setAcceptingTx(transactionId);

            const { error } = await acceptTransaction(transactionId);

            setAcceptingTx(null);

            if (error) {
              Alert.alert("Error", "Failed to accept transaction");
            } else {
              Alert.alert(
                "Success",
                "Transaction accepted! You can now start working on it."
              );
              loadTransactions();
              setActiveTab("inProgress");
            }
          },
        },
      ]
    );
  };

  // PROVIDER ACTION: Decline transaction
  const handleDecline = (transactionId) => {
    if (cancellingTx === transactionId) return; // Prevent double-tap

    Alert.alert(
      "Decline Transaction",
      "Are you sure you want to decline this request?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Decline",
          style: "destructive",
          onPress: async () => {
            setDeclingTx(transactionId);

            const { error } = await cancelTransaction(transactionId);

            setDeclingTx(null);

            if (error) {
              Alert.alert("Error", "Failed to decline transaction");
            } else {
              loadTransactions();
            }
          },
        },
      ]
    );
  };

  // REQUESTER ACTION: Cancel transaction
  const handleCancel = (transactionId) => {
    if (cancellingTx === transactionId) return; // Prevent double-tap

    Alert.alert(
      "Cancel Request",
      "Are you sure you want to cancel this request?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: async () => {
            setDeclingTx(transactionId);

            const { error } = await cancelTransaction(transactionId);

            setDeclingTx(null);

            if (error) {
              Alert.alert("Error", "Failed to cancel request");
            } else {
              loadTransactions();
            }
          },
        },
      ]
    );
  };

  // PROVIDER ACTION: Mark as complete
  const handleComplete = (transaction) => {
    console.log(`\n🎯 handleComplete CALLED`);
    console.log(`🕐 Timestamp: ${new Date().toISOString()}`);
    console.log(`🆔 Transaction ID: ${transaction.id}`);
    console.log(`🔒 Already completing?: ${completingTx === transaction.id}`);

    if (completingTx === transaction.id) {
      console.log(`⚠️ BLOCKED: Already completing this transaction`);
      return;
    }

    Alert.alert(
      "Complete Transaction",
      "Are you sure you have completed this service?",
      [
        { text: "Not Yet", style: "cancel" },
        {
          text: "Yes, Complete",
          onPress: async () => {
            console.log(`✅ User confirmed completion`);
            console.log(`🔒 Setting completingTx to: ${transaction.id}`);

            setCompletingTx(transaction.id);

            console.log(`📞 Calling completeTransaction...`);
            const { error } = await completeTransaction(transaction.id);

            console.log(`🔓 Clearing completingTx`);
            setCompletingTx(null);

            if (error) {
              console.error(`❌ Error from completeTransaction:`, error);
              Alert.alert("Error", "Failed to complete transaction");
            } else {
              console.log(`✅ Success!`);
              Alert.alert("Success", "Transaction marked as complete!");
              loadTransactions();
              setActiveTab("completed");
            }
          },
        },
      ]
    );
  };

  // REQUESTER ACTION: Rate the provider after completion
  const handleRateProvider = (transaction) => {
    setRatingPopup({
      visible: true,
      transactionId: transaction.id,
      ratedUserId: transaction.provider_id, // Rating the provider
      rating: 0,
      review: "",
    });
  };

  const confirmRatingAndComplete = async () => {
    const { transactionId, ratedUserId, rating, review } = ratingPopup;

    if (rating === 0) {
      Alert.alert("Error", "Please select a rating");
      return;
    }

    const { error } = await rateTransaction(
      transactionId,
      ratedUserId,
      rating,
      review
    );

    if (error) {
      if (error.code === "23505") {
        Alert.alert("Notice", "You have already rated this transaction.");
      } else {
        Alert.alert("Error", "Failed to submit rating");
      }
    } else {
      Alert.alert("Success", "Thank you for your rating!");
      setRatingPopup({
        visible: false,
        transactionId: null,
        ratedUserId: null,
        rating: 0,
        review: "",
      });
      loadTransactions();
    }
  };

  const handleMessage = (transaction) => {
    setMessageTarget({
      id: transaction.otherUserId,
      name: transaction.otherUserName,
      avatar_url: transaction.otherUserAvatar,
    });
    setShowMessages(true);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const renderStars = (rating) => (
    <View style={styles.starsContainer}>
      {[...Array(5)].map((_, i) => (
        <Text key={i} style={styles.star}>
          {i < rating ? "⭐" : "☆"}
        </Text>
      ))}
    </View>
  );

  const renderProgressBar = (progress) => (
    <View style={styles.progressContainer}>
      <View style={[styles.progressBar, { width: `${progress}%` }]} />
    </View>
  );

  const renderCard = (transaction) => {
    const { isRequester, isProvider } = transaction;
    const roleLabel = isProvider ? "You're providing" : "You requested";
    const roleColor = isProvider ? "#10B981" : "#FFC107";
    const isProcessing =
      completingTx === transaction.id ||
      acceptingTx === transaction.id ||
      cancellingTx === transaction.id;

    return (
      <View key={transaction.id} style={styles.card}>
        {/* Role Badge */}
        <View
          style={[
            styles.roleBadge,
            { backgroundColor: roleColor + "20", borderColor: roleColor },
          ]}
        >
          <Text style={[styles.roleBadgeText, { color: roleColor }]}>
            {roleLabel}
          </Text>
        </View>

        <View style={styles.cardHeader}>
          <View style={styles.titleSection}>
            <Text style={styles.icon}>{transaction.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{transaction.title}</Text>
              <Text style={styles.provider}>
                {isProvider
                  ? `Requested by ${transaction.otherUserName}`
                  : `Provider: ${transaction.otherUserName}`}
              </Text>
            </View>
          </View>
          <View
            style={[
              styles.statusBadge,
              getStatusBadgeColor(transaction.status, colors),
            ]}
          >
            <Text style={styles.statusText}>
              {transaction.status === "in_progress"
                ? "In Progress"
                : transaction.status.charAt(0).toUpperCase() +
                  transaction.status.slice(1)}
            </Text>
          </View>
        </View>

        {/* PENDING STATUS */}
        {transaction.status === "pending" && (
          <>
            <Text style={styles.description}>{transaction.description}</Text>
            <View style={styles.creditsRow}>
              <Text style={styles.creditsLabel}>Time Credits:</Text>
              <Text style={styles.creditsValue}>{transaction.credits}</Text>
            </View>

            {/* PROVIDER VIEW - Can Accept or Decline */}
            {isProvider && (
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[
                    styles.acceptButton,
                    isProcessing && { opacity: 0.5 },
                  ]}
                  onPress={() => handleAccept(transaction.id)}
                  disabled={isProcessing}
                >
                  <Text style={styles.acceptButtonText}>
                    {acceptingTx === transaction.id ? "Accepting..." : "Accept"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.messageButton}
                  onPress={() => handleMessage(transaction)}
                >
                  <Text style={styles.messageButtonText}>Message</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.cancelButton,
                    isProcessing && { opacity: 0.5 },
                  ]}
                  onPress={() => handleDecline(transaction.id)}
                  disabled={isProcessing}
                >
                  <Text style={styles.cancelButtonText}>
                    {cancellingTx === transaction.id
                      ? "Declining..."
                      : "Decline"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* REQUESTER VIEW - Can Cancel or Message */}
            {isRequester && (
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.messageButton}
                  onPress={() => handleMessage(transaction)}
                >
                  <Text style={styles.messageButtonText}>Message</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.cancelButton,
                    isProcessing && { opacity: 0.5 },
                  ]}
                  onPress={() => handleCancel(transaction.id)}
                  disabled={isProcessing}
                >
                  <Text style={styles.cancelButtonText}>
                    {cancellingTx === transaction.id
                      ? "Cancelling..."
                      : "Cancel Request"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}

        {/* IN PROGRESS STATUS */}
        {transaction.status === "in_progress" && (
          <>
            <Text style={styles.progressLabel}>Progress</Text>
            {renderProgressBar(transaction.progress)}
            <Text style={styles.progressText}>{transaction.progress}%</Text>

            {/* PROVIDER VIEW - Can Message and Mark Complete */}
            {isProvider && (
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.messageButton}
                  onPress={() => handleMessage(transaction)}
                >
                  <Text style={styles.messageButtonText}>Message</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.completeButton,
                    isProcessing && { opacity: 0.5 },
                  ]}
                  onPress={() => handleComplete(transaction)}
                  disabled={isProcessing}
                >
                  <Text style={styles.completeButtonText}>
                    {completingTx === transaction.id
                      ? "Completing..."
                      : "✓ Mark as Complete"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* REQUESTER VIEW - Can only Message and wait */}
            {isRequester && (
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.messageButton}
                  onPress={() => handleMessage(transaction)}
                >
                  <Text style={styles.messageButtonText}>
                    Message {transaction.otherUserName}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}

        {/* COMPLETED STATUS */}
        {transaction.status === "completed" && (
          <>
            <Text style={styles.completedInfo}>
              Completed on {formatDate(transaction.completed_at)}
            </Text>
            <View style={styles.creditsRow}>
              <Text style={styles.creditsLabel}>
                {isProvider ? "Credits Earned:" : "Credits Spent:"}
              </Text>
              <Text
                style={[
                  styles.creditsValue,
                  { color: isProvider ? "#10B981" : "#FFC107" },
                ]}
              >
                {isProvider ? "+" : "-"}
                {transaction.credits}
              </Text>
            </View>

            {/* Show existing rating */}
            {transaction.rating && (
              <>
                <Text style={styles.ratingLabel}>Service Rating:</Text>
                {renderStars(transaction.rating)}
                {transaction.review && (
                  <View style={styles.reviewContainer}>
                    <Text style={styles.reviewLabel}>Review:</Text>
                    <Text style={styles.reviewText}>{transaction.review}</Text>
                  </View>
                )}
              </>
            )}

            {/* ONLY REQUESTER can rate the provider */}
            {isRequester && !transaction.hasRated && (
              <TouchableOpacity
                style={styles.rateButton}
                onPress={() => handleRateProvider(transaction)}
              >
                <Text style={styles.rateButtonText}>⭐ Rate Service</Text>
              </TouchableOpacity>
            )}

            {/* Show confirmation if requester already rated */}
            {isRequester && transaction.hasRated && (
              <Text style={styles.ratedText}>✓ You've rated this service</Text>
            )}

            {/* Provider just sees a thank you message */}
            {isProvider && !transaction.rating && (
              <Text style={styles.waitingRatingText}>
                Waiting for requester to rate your service
              </Text>
            )}

            {isProvider && transaction.rating && (
              <Text style={styles.ratedText}>
                ✓ Requester has rated your service
              </Text>
            )}
          </>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" color="#FFC107" />
        </View>
      </SafeAreaView>
    );
  }

  const currentTabData =
    activeTab === "inProgress"
      ? transactions.inProgress
      : transactions[activeTab];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerWrapper}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Transactions</Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchIconWrapper}>
            <Image
              source={require("../../assets/mainIcons/search.png")}
              style={styles.searchIcon}
            />
          </View>
          <TextInput
            style={styles.searchInput}
            placeholder="Search transactions..."
            placeholderTextColor="#999"
            value={() => {}}
            onChangeText={() => {}}
            onSubmitEditing={() => {}}
          />
          <TouchableOpacity style={styles.filterButton} onPress={() => {}}>
            <Image
              source={require("../../assets/mainIcons/filterIcon.png")}
              style={styles.filterIcon}
            />
            {/* <Text style={browseStyles.filterIcon}>⚙</Text> */}
          </TouchableOpacity>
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
              Pending{" "}
              {transactions.pending.length > 0 &&
                `(${transactions.pending.length})`}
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
              In Progress{" "}
              {transactions.inProgress.length > 0 &&
                `(${transactions.inProgress.length})`}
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
              Completed
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.cardsContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#FFC107"
          />
        }
      >
        {currentTabData.length > 0 ? (
          currentTabData.map((transaction) => renderCard(transaction))
        ) : (
          <View style={styles.emptyContainer}>
            <Image
              style={styles.emptyIcon}
              source={
                activeTab === "pending"
                  ? require("../../assets/mainIcons/pending.png")
                  : activeTab === "inProgress"
                  ? require("../../assets/mainIcons/progress.png")
                  : require("../../assets/mainIcons/complete.png")
              }
            />
            {/* <Text style={styles.emptyIcon}>
              {activeTab === "pending"
                ? "🕐"
                : activeTab === "inProgress"
                ? "⚙️"
                : "✅"}
            </Text> */}
            <Text style={styles.emptyText}>
              No {activeTab === "inProgress" ? "in progress" : activeTab}{" "}
              transactions
            </Text>
            <Text style={styles.emptySubtext}>
              {activeTab === "pending"
                ? "Your pending requests will appear here"
                : activeTab === "inProgress"
                ? "Transactions in progress will appear here"
                : "Completed transactions will appear here"}
            </Text>
          </View>
        )}
        <View style={{ height: 100 }} />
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

      {/* Rating Popup */}
      {ratingPopup.visible && (
        <View style={styles.ratingOverlay}>
          <View style={styles.ratingModal}>
            <Text style={styles.ratingTitle}>Rate this experience</Text>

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

            <TextInput
              style={styles.reviewInput}
              placeholder="Write a review (optional)"
              placeholderTextColor={colors.muted}
              multiline
              numberOfLines={4}
              value={ratingPopup.review}
              onChangeText={(text) =>
                setRatingPopup((p) => ({ ...p, review: text }))
              }
            />

            <View style={styles.ratingButtons}>
              <TouchableOpacity
                style={styles.cancelRatingBtn}
                onPress={() =>
                  setRatingPopup({
                    visible: false,
                    transactionId: null,
                    ratedUserId: null,
                    rating: 0,
                    review: "",
                  })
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
