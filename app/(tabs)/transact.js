import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { TextInput, ActivityIndicator, RefreshControl, Alert } from "react-native";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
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
  calculateProgress,
} from "../../services/transactionService";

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
    loadTransactions();
  }, [user]);

  // Auto-update progress for in-progress transactions
  useEffect(() => {
    const interval = setInterval(() => {
      setTransactions(prev => ({
        ...prev,
        inProgress: prev.inProgress.map(tx => ({
          ...tx,
          progress: calculateProgress(tx.started_at, tx.time_duration),
        })),
      }));
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  const loadTransactions = async () => {
    try {
      const { data, error } = await getTransactions();
      
      if (error) {
        console.error('Error loading transactions:', error);
        return;
      }

      // Separate transactions by status
      const pending = [];
      const inProgress = [];
      const completed = [];

      data?.forEach(tx => {
        // Determine if current user is requester or provider
        const isRequester = tx.requester_id === user?.id;
        const otherUser = isRequester ? tx.provider : tx.requester;

        const transformedTx = {
          id: tx.id,
          title: tx.title,
          description: tx.description,
          provider: `with ${otherUser?.full_name || 'Unknown'}`,
          providerData: otherUser,
          providerId: isRequester ? tx.provider_id : tx.requester_id,
          status: tx.status,
          progress: tx.status === 'in_progress' 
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
        };

        switch (tx.status) {
          case 'pending':
            pending.push(transformedTx);
            break;
          case 'in_progress':
            inProgress.push(transformedTx);
            break;
          case 'completed':
            completed.push(transformedTx);
            break;
        }
      });

      setTransactions({ pending, inProgress, completed });
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return '🕐';
      case 'in_progress': return '⚙️';
      case 'completed': return '✅';
      case 'cancelled': return '❌';
      default: return '📋';
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadTransactions();
  };

  const handleAccept = async (transactionId) => {
    const { error } = await acceptTransaction(transactionId);
    if (error) {
      Alert.alert('Error', 'Failed to accept transaction');
    } else {
      loadTransactions();
      setActiveTab('inProgress');
    }
  };

  const handleCancel = (transactionId) => {
    Alert.alert(
      'Cancel Transaction',
      'Are you sure you want to cancel this transaction?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes',
          style: 'destructive',
          onPress: async () => {
            const { error } = await cancelTransaction(transactionId);
            if (error) {
              Alert.alert('Error', 'Failed to cancel transaction');
            } else {
              loadTransactions();
            }
          },
        },
      ]
    );
  };

  const handleComplete = (transaction) => {
    setRatingPopup({
      visible: true,
      transactionId: transaction.id,
      providerId: transaction.providerId,
      rating: 0,
      review: "",
    });
  };

  const confirmRatingAndComplete = async () => {
    const { transactionId, providerId, rating, review } = ratingPopup;
    
    if (rating === 0) {
      Alert.alert('Error', 'Please select a rating');
      return;
    }

    // Complete transaction
    const { error: completeError } = await completeTransaction(transactionId);
    if (completeError) {
      Alert.alert('Error', 'Failed to complete transaction');
      return;
    }

    // Add rating
    const { error: ratingError } = await rateTransaction(
      transactionId,
      providerId,
      rating,
      review
    );

    if (ratingError) {
      console.error('Rating error:', ratingError);
    }

    setRatingPopup({ visible: false, transactionId: null, providerId: null, rating: 0, review: "" });
    loadTransactions();
    setActiveTab('completed');
  };

  const handleMessage = (transaction) => {
    setMessageTarget({
      id: transaction.providerId,
      name: transaction.providerData?.full_name || 'User',
      avatar_url: transaction.providerData?.avatar_url,
    });
    setShowMessages(true);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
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

  const renderCard = (transaction) => (
    <View key={transaction.id} style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.titleSection}>
          <Text style={styles.icon}>{transaction.icon}</Text>
          <View>
            <Text style={styles.cardTitle}>{transaction.title}</Text>
            <Text style={styles.provider}>{transaction.provider}</Text>
          </View>
        </View>
        <View style={[styles.statusBadge, getStatusBadgeColor(transaction.status, colors)]}>
          <Text style={styles.statusText}>
            {transaction.status === 'in_progress' ? 'In Progress' : 
             transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
          </Text>
        </View>
      </View>

      {transaction.status === "pending" && (
        <>
          <Text style={styles.description}>{transaction.description}</Text>
          <Text style={styles.creditsInfo}>{transaction.credits} Time Credits</Text>
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.acceptButton}
              onPress={() => handleAccept(transaction.id)}
            >
              <Text style={styles.acceptButtonText}>Accept</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.messageButton}
              onPress={() => handleMessage(transaction)}
            >
              <Text style={styles.messageButtonText}>Message</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => handleCancel(transaction.id)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {transaction.status === "in_progress" && (
        <>
          <Text style={styles.progressLabel}>Progress</Text>
          {renderProgressBar(transaction.progress)}
          <Text style={styles.progressText}>{transaction.progress}%</Text>
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.messageButton}
              onPress={() => handleMessage(transaction)}
            >
              <Text style={styles.messageButtonText}>Message</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.completeButton}
              onPress={() => handleComplete(transaction)}
            >
              <Text style={styles.completeButtonText}>✓ Mark as Complete</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {transaction.status === "completed" && (
        <>
          <Text style={styles.completedInfo}>
            Completed on {formatDate(transaction.completed_at)} • {transaction.credits} Time Credits earned
          </Text>
          {transaction.rating && (
            <>
              <Text style={styles.ratingLabel}>Rating:</Text>
              {renderStars(transaction.rating)}
              {transaction.review && (
                <View style={styles.reviewContainer}>
                  <Text style={styles.reviewLabel}>Review:</Text>
                  <Text style={styles.reviewText}>{transaction.review}</Text>
                </View>
              )}
            </>
          )}
        </>
      )}
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#FFC107" />
        </View>
      </SafeAreaView>
    );
  }

  const currentTabData = activeTab === 'inProgress' 
    ? transactions.inProgress 
    : transactions[activeTab];

  return (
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
            <Text style={[styles.tabText, activeTab === "pending" && styles.activeTabText]}
            >
              Pending
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === "inProgress" && styles.activeTab]}
            onPress={() => setActiveTab("inProgress")}
          >
            <Text style={[styles.tabText, activeTab === "inProgress" && styles.activeTabText]}>
              In Progress
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === "completed" && styles.activeTab]}
            onPress={() => setActiveTab("completed")}
          >
            <Text style={[styles.tabText, activeTab === "completed" && styles.activeTabText]}>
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
            <Text style={styles.emptyIcon}>
              {activeTab === 'pending' ? '📋' : activeTab === 'inProgress' ? '⚙️' : '✅'}
            </Text>
            <Text style={styles.emptyText}>No {activeTab} transactions</Text>
            <Text style={styles.emptySubtext}>
              {activeTab === 'pending' 
                ? 'Your pending requests will appear here'
                : activeTab === 'inProgress'
                ? 'Transactions in progress will appear here'
                : 'Completed transactions will appear here'}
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
                      ratingPopup.rating >= i ? styles.starActive : styles.starInactive,
                    ]}
                  >
                    ★
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.reviewInput}
              placeholder="Add a review (optional)"
              placeholderTextColor={colors.muted}
              multiline
              numberOfLines={4}
              value={ratingPopup.review}
              onChangeText={(text) => setRatingPopup((p) => ({ ...p, review: text }))}
            />

            <View style={styles.ratingButtons}>
              <TouchableOpacity
                style={styles.cancelRatingBtn}
                onPress={() => setRatingPopup({ visible: false, transactionId: null, providerId: null, rating: 0, review: "" })}
              >
                <Text style={styles.cancelRatingText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.submitRatingBtn, ratingPopup.rating === 0 && { opacity: 0.6 }]}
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