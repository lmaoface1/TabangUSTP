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
  startService,
  completeTransaction,
  rateTransaction,
  updateProgress,
  calculateProgress,
  approveTransaction,
} from "../../services/transactionService";
import { getUserProfile } from "../../services/profileService";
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

  const [userCredits, setUserCredits] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredTransactions, setFilteredTransactions] = useState({
    pending: [],
    awaiting_approval: [],
    approved: [],
    inProgress: [],
    completed: [],
  });

  const [completingTx, setCompletingTx] = useState(null);
  const [acceptingTx, setAcceptingTx] = useState(null);
  const [cancellingTx, setCancellingTx] = useState(null);

  const [ratingPopup, setRatingPopup] = useState({
    visible: false,
    transactionId: null,
    providerId: null,
    rating: 0,
    review: "",
  });

  const [transactions, setTransactions] = useState({
    pending: [],
    awaiting_approval: [],
    approved: [],
    inProgress: [],
    completed: [],
  });

  useEffect(() => {
    if (user) {
      loadTransactions();
      loadUserCredits();
    }

    const channel = supabase
      .channel("public:transactions")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "transactions" },
        () => {
          loadTransactions();
          loadUserCredits();
        }
      )
      .subscribe();

    const profileChannel = supabase
      .channel(`profile-changes-${user?.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "profiles",
          filter: `id=eq.${user?.id}`,
        },
        (payload) => {
          loadUserCredits();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
      supabase.removeChannel(profileChannel);
    };
  }, [user]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTransactions((prev) => ({
        ...prev,
        inProgress: prev.inProgress.map((tx) => ({
          ...tx,
          progress: tx.isProvider
            ? tx.progress
            : calculateProgress(tx.started_at, tx.time_duration),
        })),
      }));
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // Filter transactions based on search query
  useEffect(() => {
    filterTransactions();
  }, [searchQuery, transactions]);

  const filterTransactions = () => {
    if (!searchQuery.trim()) {
      setFilteredTransactions(transactions);
      return;
    }

    const query = searchQuery.toLowerCase().trim();

    const filterByQuery = (transactionList) => {
      return transactionList.filter(
        (transaction) =>
          transaction.title.toLowerCase().includes(query) ||
          transaction.description.toLowerCase().includes(query) ||
          transaction.otherUserName.toLowerCase().includes(query) ||
          transaction.status.toLowerCase().includes(query)
      );
    };

    setFilteredTransactions({
      pending: filterByQuery(transactions.pending),
      awaiting_approval: filterByQuery(transactions.awaiting_approval),
      approved: filterByQuery(transactions.approved),
      inProgress: filterByQuery(transactions.inProgress),
      completed: filterByQuery(transactions.completed),
    });
  };

  const loadUserCredits = async () => {
    try {
      const { data, error } = await getUserProfile();
      if (data && !error) {
        setUserCredits(data.time_credits);
      }
    } catch (error) {
      console.error("Error loading user credits:", error);
    }
  };

  const loadTransactions = async () => {
    try {
      const { data, error } = await getTransactions();

      if (error) {
        return;
      }

      const pending = [];
      const awaiting_approval = [];
      const approved = [];
      const inProgress = [];
      const completed = [];

      data?.forEach((tx) => {
        const isRequester = tx.requester_id === user?.id;
        const isProvider = tx.provider_id === user?.id;
        const otherUser = isRequester ? tx.provider : tx.requester;
        const otherUserId = isRequester ? tx.provider_id : tx.requester_id;

        const transformedTx = {
          id: tx.id,
          title: tx.title,
          description: tx.description,
          otherUserName: otherUser?.full_name || "Unknown",
          otherUserAvatar: otherUser?.avatar_url,
          otherUserId: otherUserId,
          isRequester,
          isProvider,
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
          rating: tx.ratings?.[0]?.rating || null,
          review: tx.ratings?.[0]?.review || null,
          hasRated: tx.ratings?.some((r) => r.rater_id === user?.id),
          provider_id: tx.provider_id,
          requester_id: tx.requester_id,
        };

        switch (tx.status) {
          case "pending":
            pending.push(transformedTx);
            break;
          case "awaiting_approval":
            awaiting_approval.push(transformedTx);
            break;
          case "approved":
            approved.push(transformedTx);
            break;
          case "in_progress":
            inProgress.push(transformedTx);
            break;
          case "completed":
            completed.push(transformedTx);
            break;
        }
      });

      const newTransactions = {
        pending: [...pending, ...awaiting_approval, ...approved].sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        ),
        awaiting_approval,
        approved,
        inProgress,
        completed,
      };

      setTransactions(newTransactions);
      setFilteredTransactions(newTransactions);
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
        return require("../../assets/mainIcons/pending.png");
      case "in_progress":
        return require("../../assets/mainIcons/progress.png");
      case "completed":
        return require("../../assets/mainIcons/complete.png");
      case "cancelled":
        return require("../../assets/mainIcons/decline.png");
      default:
        return require("../../assets/tabBarIcons/transaction.png");
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadTransactions();
    loadUserCredits();
  };

  const handleSearch = (text) => {
    setSearchQuery(text);
  };

  const clearSearch = () => {
    setSearchQuery("");
  };

  const handleAccept = async (transaction) => {
    if (acceptingTx === transaction.id) return;

    const isRequesterApproving = transaction.status === "awaiting_approval";
    const isProviderAccepting =
      transaction.status === "pending" && transaction.isProvider;

    let alertTitle, alertMessage, successMessage, actionFunction;

    if (isRequesterApproving) {
      alertTitle = "Accept Help";
      alertMessage =
        "Are you sure you want to accept help from this user? This will allow them to start the service.";
      successMessage = "Help approved! The provider can now start the service.";
      actionFunction = approveTransaction;
    } else if (isProviderAccepting) {
      alertTitle = "Accept Request";
      alertMessage =
        "Are you sure you want to accept this request? The requester will need to approve your help before you can start.";
      successMessage = "Request accepted! Waiting for requester approval.";
      actionFunction = acceptTransaction;
    } else {
      return;
    }

    Alert.alert(alertTitle, alertMessage, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Accept",
        onPress: async () => {
          setAcceptingTx(transaction.id);
          const { error } = await actionFunction(transaction.id);
          setAcceptingTx(null);

          if (error) {
            Alert.alert(
              "Error",
              error.message || "Failed to accept transaction"
            );
          } else {
            Alert.alert("Success", successMessage);
            loadTransactions();
            setActiveTab("pending");
          }
        },
      },
    ]);
  };

  const handleStartService = async (transactionId) => {
    if (acceptingTx === transactionId) return;

    Alert.alert(
      "Start Service",
      "Are you sure you want to start this service? The requester will be notified.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Start",
          onPress: async () => {
            setAcceptingTx(transactionId);
            const { error } = await startService(transactionId);
            setAcceptingTx(null);

            if (error) {
              Alert.alert("Error", "Failed to start service.");
            } else {
              Alert.alert("Success", "Service started!");
              loadTransactions();
              setActiveTab("inProgress");
            }
          },
        },
      ]
    );
  };

  const handleCancel = async (transactionId) => {
    if (cancellingTx === transactionId) return;

    Alert.alert(
      "Cancel Request",
      "Are you sure you want to cancel this request?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: async () => {
            setCancellingTx(transactionId);
            const { error } = await cancelTransaction(transactionId);
            setCancellingTx(null);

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

  const handleDecline = async (transactionId) => {
    if (cancellingTx === transactionId) return;

    Alert.alert(
      "Decline Request",
      "Are you sure you want to decline this request?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Decline",
          style: "destructive",
          onPress: async () => {
            setCancellingTx(transactionId);
            const { error } = await cancelTransaction(transactionId);
            setCancellingTx(null);

            if (error) {
              Alert.alert("Error", "Failed to decline request");
            } else {
              Alert.alert("Success", "Request declined");
              loadTransactions();
            }
          },
        },
      ]
    );
  };

  const handleComplete = (transaction) => {
    if (completingTx === transaction.id) {
      return;
    }

    Alert.alert(
      "Complete Transaction",
      "Are you sure you have completed this service? Credits will be transferred immediately.",
      [
        { text: "Not Yet", style: "cancel" },
        {
          text: "Yes, Complete",
          onPress: async () => {
            setCompletingTx(transaction.id);

            const { error } = await completeTransaction(transaction.id);

            setCompletingTx(null);

            if (error) {
              Alert.alert("Error", "Failed to complete transaction");
            } else {
              await loadUserCredits();

              Alert.alert(
                "Success",
                "Transaction completed! Credits have been transferred.",
                [
                  {
                    text: "OK",
                    onPress: () => {
                      loadTransactions();
                      setActiveTab("completed");
                    },
                  },
                ]
              );
            }
          },
        },
      ]
    );
  };

  const handleRateProvider = (transaction) => {
    setRatingPopup({
      visible: true,
      transactionId: transaction.id,
      ratedUserId: transaction.provider_id,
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

    let roleLabel, roleColor, roleIcon;

    if (transaction.status === "pending") {
      if (isRequester) {
        roleLabel = "You Requested";
        roleColor = "#FFC107";
        roleIcon = "⏳";
      } else if (isProvider) {
        roleLabel = "New Request";
        roleColor = "#10B981";
        roleIcon = "📬";
      }
    } else if (transaction.status === "awaiting_approval") {
      if (isRequester) {
        roleLabel = "Approval Needed";
        roleColor = "#FFC107";
        roleIcon = "🤔";
      } else if (isProvider) {
        roleLabel = "Awaiting Approval";
        roleColor = "#3B82F6";
        roleIcon = "⏳";
      }
    } else if (transaction.status === "approved") {
      if (isRequester) {
        roleLabel = "Help Approved";
        roleColor = "#10B981";
        roleIcon = "👍";
      } else if (isProvider) {
        roleLabel = "Ready to Start";
        roleColor = "#3B82F6";
        roleIcon = "▶️";
      }
    } else if (transaction.status === "in_progress") {
      if (isProvider) {
        roleLabel = "You're Providing";
        roleColor = "#10B981";
        roleIcon = "🔧";
      } else {
        roleLabel = "Service in Progress";
        roleColor = "#3B82F6";
        roleIcon = "⏱️";
      }
    } else if (transaction.status === "completed") {
      if (isProvider) {
        roleLabel = "You Provided";
        roleColor = "#10B981";
        roleIcon = "✅";
      } else {
        roleLabel = "Service Received";
        roleColor = "#8B5CF6";
        roleIcon = "🎉";
      }
    }

    const isProcessing =
      completingTx === transaction.id ||
      acceptingTx === transaction.id ||
      cancellingTx === transaction.id;

    return (
      <View key={transaction.id} style={styles.card}>
        <View
          style={[
            styles.roleBadge,
            { backgroundColor: roleColor + "20", borderColor: roleColor },
          ]}
        >
          <Text style={styles.roleBadgeIcon}>{roleIcon}</Text>
          <Text style={[styles.roleBadgeText, { color: roleColor }]}>
            {roleLabel}
          </Text>
        </View>

        <View style={styles.cardHeader}>
          <View style={styles.titleSection}>
            <Image source={transaction.icon} style={styles.iconImage} />
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{transaction.title}</Text>
              <Text style={styles.provider}>
                {isProvider
                  ? `Requested by: ${transaction.otherUserName}`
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

        {transaction.status === "pending" && (
          <>
            <Text style={styles.description}>{transaction.description}</Text>
            <View style={styles.creditsRow}>
              <Text style={styles.creditsLabel}>Time Credits:</Text>
              <Text style={styles.creditsValue}>{transaction.credits}</Text>
            </View>

            {isRequester && (
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[styles.acceptButton, { paddingVertical: 8 }]}
                  disabled={true}
                >
                  <Text style={[styles.acceptButtonText, { fontSize: 13 }]}>
                    Accept Help
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.messageButton}
                  onPress={() => handleMessage(transaction)}
                >
                  <Text style={[styles.messageButtonText, { fontSize: 13 }]}>
                    Message
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.cancelButton, { paddingVertical: 8 }]}
                  onPress={() => handleCancel(transaction.id)}
                  disabled={cancellingTx === transaction.id}
                >
                  <Text style={[styles.cancelButtonText, { fontSize: 13 }]}>
                    {cancellingTx === transaction.id
                      ? "Cancelling..."
                      : "Cancel"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
            {isProvider && (
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[
                    styles.acceptButton,
                    { paddingVertical: 8 },
                    acceptingTx === transaction.id && { opacity: 0.5 },
                  ]}
                  onPress={() => handleAccept(transaction)}
                  disabled={acceptingTx === transaction.id}
                >
                  <Text style={[styles.acceptButtonText, { fontSize: 13 }]}>
                    {acceptingTx === transaction.id
                      ? "Accepting..."
                      : "Accept Request"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.messageButton}
                  onPress={() => handleMessage(transaction)}
                >
                  <Text style={[styles.messageButtonText, { fontSize: 13 }]}>
                    Message
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.cancelButton, { paddingVertical: 8 }]}
                  onPress={() => handleDecline(transaction.id)}
                  disabled={cancellingTx === transaction.id}
                >
                  <Text style={[styles.cancelButtonText, { fontSize: 13 }]}>
                    {cancellingTx === transaction.id
                      ? "Declining..."
                      : "Decline"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}

        {transaction.status === "awaiting_approval" && (
          <>
            <Text style={styles.description}>{transaction.description}</Text>
            <View style={styles.creditsRow}>
              <Text style={styles.creditsLabel}>Time Credits:</Text>
              <Text style={styles.creditsValue}>{transaction.credits}</Text>
            </View>
            {isProvider && (
              <>
                <View style={styles.waitingBanner}>
                  <Text style={styles.waitingIcon}>⏳</Text>
                  <Text style={styles.waitingText}>
                    Waiting for {transaction.otherUserName} to approve your
                    help. The "Start Service" button will be enabled once they
                    accept.
                  </Text>
                </View>
                <View style={styles.buttonContainer}>
                  <TouchableOpacity
                    style={[
                      styles.acceptButton,
                      { opacity: 0.5, paddingVertical: 8 },
                    ]}
                    disabled={true}
                  >
                    <Text style={[styles.acceptButtonText, { fontSize: 13 }]}>
                      Start Service
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.messageButton}
                    onPress={() => handleMessage(transaction)}
                  >
                    <Text style={[styles.messageButtonText, { fontSize: 13 }]}>
                      Message
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.cancelButton, { paddingVertical: 8 }]}
                    onPress={() => handleCancel(transaction.id)}
                    disabled={cancellingTx === transaction.id}
                  >
                    <Text style={[styles.cancelButtonText, { fontSize: 13 }]}>
                      {cancellingTx === transaction.id
                        ? "Cancelling..."
                        : "Cancel"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
            {isRequester && (
              <>
                <View style={styles.waitingBanner}>
                  <Text style={styles.waitingIcon}>📬</Text>
                  <Text style={styles.waitingText}>
                    {transaction.otherUserName} accepted your request.
                  </Text>
                </View>
                <View style={styles.buttonContainer}>
                  <TouchableOpacity
                    style={[
                      styles.acceptButton,
                      { paddingVertical: 8 },
                      acceptingTx === transaction.id && { opacity: 0.5 },
                    ]}
                    onPress={() => handleAccept(transaction)}
                    disabled={acceptingTx === transaction.id}
                  >
                    <Text style={[styles.acceptButtonText, { fontSize: 13 }]}>
                      {acceptingTx === transaction.id
                        ? "Accepting..."
                        : "Accept Help"}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.messageButton}
                    onPress={() => handleMessage(transaction)}
                  >
                    <Text style={[styles.messageButtonText, { fontSize: 13 }]}>
                      Message
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.cancelButton, { paddingVertical: 8 }]}
                    onPress={() => handleDecline(transaction.id)}
                    disabled={cancellingTx === transaction.id}
                  >
                    <Text style={[styles.cancelButtonText, { fontSize: 13 }]}>
                      {cancellingTx === transaction.id
                        ? "Declining..."
                        : "Decline"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </>
        )}

        {transaction.status === "approved" && (
          <>
            <Text style={styles.description}>{transaction.description}</Text>
            <View style={styles.creditsRow}>
              <Text style={styles.creditsLabel}>Time Credits:</Text>
              <Text style={styles.creditsValue}>{transaction.credits}</Text>
            </View>

            {isProvider && (
              <>
                <View style={styles.waitingBanner}>
                  <Text style={styles.waitingIcon}>👍</Text>
                  <Text style={styles.waitingText}>
                    Request approved! You can now start the service.
                  </Text>
                </View>
                <View style={styles.buttonContainer}>
                  <TouchableOpacity
                    style={[
                      styles.acceptButton,
                      { paddingVertical: 8 },
                      acceptingTx === transaction.id && { opacity: 0.5 },
                    ]}
                    onPress={() => handleStartService(transaction.id)}
                    disabled={acceptingTx === transaction.id}
                  >
                    <Text style={[styles.acceptButtonText, { fontSize: 13 }]}>
                      {acceptingTx === transaction.id
                        ? "Starting..."
                        : "Start Service"}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.messageButton}
                    onPress={() => handleMessage(transaction)}
                  >
                    <Text style={[styles.messageButtonText, { fontSize: 13 }]}>
                      Message
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.cancelButton,
                      { paddingVertical: 8 },
                      cancellingTx === transaction.id && { opacity: 0.5 },
                    ]}
                    onPress={() => handleCancel(transaction.id)}
                    disabled={cancellingTx === transaction.id}
                  >
                    <Text style={[styles.cancelButtonText, { fontSize: 13 }]}>
                      {cancellingTx === transaction.id
                        ? "Cancelling..."
                        : "Cancel"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {isRequester && (
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.messageButton}
                  onPress={() => handleMessage(transaction)}
                >
                  <Text style={[styles.messageButtonText, { fontSize: 13 }]}>
                    Message
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.cancelButton, { paddingVertical: 8 }]}
                  onPress={() => handleCancel(transaction.id)}
                  disabled={cancellingTx === transaction.id}
                >
                  <Text style={[styles.cancelButtonText, { fontSize: 13 }]}>
                    {cancellingTx === transaction.id
                      ? "Cancelling..."
                      : "Cancel"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}

        {transaction.status === "in_progress" && (
          <>
            <Text style={styles.progressLabel}>Progress</Text>
            {renderProgressBar(transaction.progress)}
            <Text style={styles.progressText}>{transaction.progress}%</Text>

            {isProvider && (
              <>
                <View style={styles.buttonContainer}>
                  <TouchableOpacity
                    style={[
                      styles.acceptButton,
                      isProcessing && { opacity: 0.5 },
                    ]}
                    onPress={() => handleComplete(transaction)}
                    disabled={isProcessing}
                  >
                    <Text style={styles.acceptButtonText}>
                      {completingTx === transaction.id
                        ? "Completing..."
                        : "Mark as Complete"}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.messageButton}
                    onPress={() => handleMessage(transaction)}
                  >
                    <Text style={styles.messageButtonText}>💬 Message</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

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

            {isRequester && !transaction.hasRated && (
              <TouchableOpacity
                style={styles.rateButton}
                onPress={() => handleRateProvider(transaction)}
              >
                <Text style={styles.rateButtonText}>⭐ Rate Service</Text>
              </TouchableOpacity>
            )}

            {isRequester && transaction.hasRated && (
              <Text style={styles.ratedText}>✓ You've rated this service</Text>
            )}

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
      ? filteredTransactions.inProgress
      : filteredTransactions[activeTab];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerWrapper}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Transactions</Text>
          <View style={styles.creditsDisplay}>
            <Image
              source={require("../../assets/credit.png")}
              style={styles.creditIcon}
            />
            <Text style={styles.creditsDisplayText}>{userCredits}</Text>
          </View>
        </View>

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
            value={searchQuery}
            onChangeText={handleSearch}
            onSubmitEditing={() => {}}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity style={styles.clearButton} onPress={clearSearch}>
              <Text style={styles.clearButtonText}>✕</Text>
            </TouchableOpacity>
          )}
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
              {filteredTransactions.pending.length > 0 &&
                `(${filteredTransactions.pending.length})`}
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
              {filteredTransactions.inProgress.length > 0 &&
                `(${filteredTransactions.inProgress.length})`}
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
        {searchQuery.length > 0 && (
          <View style={styles.searchResultsHeader}>
            <Text style={styles.searchResultsText}>
              {currentTabData.length} result
              {currentTabData.length !== 1 ? "s" : ""} for "{searchQuery}"
            </Text>
          </View>
        )}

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
            <Text style={styles.emptyText}>
              {searchQuery.length > 0
                ? "No matching transactions found"
                : `No ${
                    activeTab === "inProgress" ? "in progress" : activeTab
                  } transactions`}
            </Text>
            <Text style={styles.emptySubtext}>
              {searchQuery.length > 0
                ? "Try different search terms"
                : activeTab === "pending"
                ? "Your pending requests will appear here"
                : activeTab === "inProgress"
                ? "Transactions in progress will appear here"
                : "Completed transactions will appear here"}
            </Text>
          </View>
        )}
        <View style={{ height: 100 }} />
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
