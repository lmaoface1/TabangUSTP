import React, { useEffect, useRef, useState } from "react";
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  StyleSheet, 
  TextInput, 
  Platform, 
  Modal,
  ActivityIndicator,
  Image,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../contexts/AuthContext";
import {
  getOrCreateConversation,
  getMessages,
  sendMessage,
  markMessagesAsRead,
  subscribeToMessages,
  unsubscribeFromMessages,
} from "../services/messageService";
import { createTransaction, validateCredits } from "../services/transactionService";
import { getUserCredits } from "../services/profileService";
import { 
  getUserPresence, 
  subscribeToPresence, 
  unsubscribeFromPresence,
  formatLastSeen 
} from "../services/presenceService";

export default function Messages({ visible, onClose, user, postData }) {
  const { user: currentUser } = useAuth();
  const contact = user?.name || "User";
  const contactAvatar = user?.avatar_url;
  const otherUserId = user?.id;

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [userCredits, setUserCredits] = useState(0);
  const [presence, setPresence] = useState(null); // ✅ Track online status
  const scrollRef = useRef(null);
  const subscriptionRef = useRef(null);
  const presenceSubRef = useRef(null);

  useEffect(() => {
    if (visible && otherUserId) {
      initializeConversation();
      checkUserCredits();
      loadUserPresence(); // ✅ Load online status
    }

    return () => {
      if (subscriptionRef.current) {
        unsubscribeFromMessages(subscriptionRef.current);
      }
      if (presenceSubRef.current) {
        unsubscribeFromPresence(presenceSubRef.current);
      }
    };
  }, [visible, otherUserId]);

  // ✅ Load user's online/offline status
  const loadUserPresence = async () => {
    try {
      const { data, error } = await getUserPresence(otherUserId);
      if (!error && data) {
        setPresence(data);

        // Subscribe to presence changes
        presenceSubRef.current = subscribeToPresence(otherUserId, (newPresence) => {
          setPresence(newPresence);
        });
      }
    } catch (error) {
      console.error('Error loading presence:', error);
    }
  };

  const checkUserCredits = async () => {
    const { data, error } = await getUserCredits();
    if (!error && data !== null) {
      setUserCredits(data);
    } else {
      setUserCredits(0);
    }
  };

  const initializeConversation = async () => {
    setLoading(true);
    
    const { data: conversation, error: convError } = await getOrCreateConversation(otherUserId);
    
    if (convError || !conversation) {
      console.error('Error getting conversation:', convError);
      setLoading(false);
      return;
    }

    setConversationId(conversation.id);

    const { data: messagesData, error: msgError } = await getMessages(conversation.id);
    
    if (!msgError && messagesData) {
      setMessages(messagesData);
      await markMessagesAsRead(conversation.id);
    }

    subscriptionRef.current = subscribeToMessages(conversation.id, (newMessage) => {
      setMessages(prev => [...prev, newMessage]);
      markMessagesAsRead(conversation.id);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
    });

    setLoading(false);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: false }), 100);
  };

  const handleCreateTransaction = async (requestOrOffer) => {
    const isRequest = requestOrOffer.type === 'request';
    const requiredCredits = requestOrOffer.credits;
    const isRequester = !isRequest;
    
    if (isRequester) {
      const { hasEnough, currentCredits } = await validateCredits(currentUser?.id, requiredCredits);
      
      if (!hasEnough) {
        Alert.alert(
          'Insufficient Credits',
          `You need ${requiredCredits} U-Points but have ${currentCredits || 0}.\n\nEarn more credits by completing services for others!`,
          [{ text: 'OK' }]
        );
        setUserCredits(currentCredits || 0);
        return;
      }
    }

    Alert.alert(
      'Create Transaction',
      isRequester 
        ? `You'll request this service for ${requiredCredits} U-Points. Credits will transfer when the service is completed.`
        : `You'll provide this service and earn ${requiredCredits} U-Points when completed.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            const transactionData = {
              request_id: isRequest ? requestOrOffer.id : null,
              offer_id: !isRequest ? requestOrOffer.id : null,
              requester_id: isRequester ? currentUser.id : otherUserId,
              provider_id: isRequester ? otherUserId : currentUser.id,
              title: requestOrOffer.title,
              description: requestOrOffer.description,
              time_duration: requestOrOffer.time_needed || requestOrOffer.time_available,
              credits: requiredCredits,
            };

            const { data, error } = await createTransaction(transactionData);

            if (error) {
              if (error.code === 'INSUFFICIENT_CREDITS') {
                Alert.alert('Insufficient Credits', error.message);
              } else {
                Alert.alert('Error', 'Failed to create transaction');
              }
            } else {
              Alert.alert(
                'Success',
                'Transaction created! Check the Transactions tab to track progress.',
                [{ text: 'OK' }]
              );
              checkUserCredits();
            }
          }
        }
      ]
    );
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const h = date.getHours();
    const m = date.getMinutes().toString().padStart(2, "0");
    const ampm = h >= 12 ? "PM" : "AM";
    const hr = h % 12 === 0 ? 12 : h % 12;
    return `${hr}:${m} ${ampm}`;
  };

  const handleSendMessage = async () => {
    const msgText = text.trim();
    if (!msgText || !conversationId || sending) return;

    setSending(true);
    setText("");

    const { data, error } = await sendMessage(conversationId, msgText);
    
    if (error) {
      console.error('Error sending message:', error);
      setText(msgText);
    } else {
      setMessages(prev => [...prev, {
        ...data,
        sender: { id: currentUser.id }
      }]);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
    }

    setSending(false);
  };

  const isMyMessage = (message) => {
    return message.sender_id === currentUser?.id || message.sender?.id === currentUser?.id;
  };

  // ✅ Get status display text and color
  const getStatusDisplay = () => {
    if (!presence) return { text: 'Offline', color: '#6B7280' };
    
    if (presence.is_online) {
      return { text: 'Active now', color: '#10B981' };
    }
    
    return { 
      text: formatLastSeen(presence.last_seen), 
      color: '#9AA4B2' 
    };
  };

  const statusDisplay = getStatusDisplay();

  return (
    <Modal
      animationType="slide"
      transparent={false}
      visible={visible}
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.screen} edges={["top", "left", "right", "bottom"]}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity onPress={onClose} style={styles.iconTouch}>
              <Text style={styles.icon}>←</Text>
            </TouchableOpacity>

            <View style={styles.profile}>
              <View style={styles.avatarContainer}>
                {contactAvatar ? (
                  <Image source={{ uri: contactAvatar }} style={styles.avatarImage} />
                ) : (
                  <View style={styles.avatar}>
                    <View style={styles.silhouetteHead} />
                    <View style={styles.silhouetteBody} />
                  </View>
                )}
                
                {/* ✅ Online Status Indicator */}
                <View
                  style={[
                    styles.onlineIndicator,
                    presence?.is_online 
                      ? styles.onlineIndicatorActive 
                      : styles.onlineIndicatorInactive
                  ]}
                />
              </View>

              <View>
                <Text style={styles.name}>{contact}</Text>
                {/* ✅ Dynamic Status Text */}
                <Text style={[styles.status, { color: statusDisplay.color }]}>
                  {statusDisplay.text}
                </Text>
              </View>
            </View>
          </View>

          {/* Credit Badge */}
          <View style={styles.creditBadge}>
            <Text style={styles.creditText}>{userCredits} 💰</Text>
          </View>
        </View>

        {/* Transaction Creation Button (if postData provided) */}
        {postData && (
          <TouchableOpacity 
            style={styles.transactionBanner}
            onPress={() => handleCreateTransaction(postData)}
          >
            <View style={styles.transactionInfo}>
              <Text style={styles.transactionTitle}>{postData.title}</Text>
              <Text style={styles.transactionSubtitle}>
                {postData.type === 'request' ? 'Accept & Earn' : 'Request Service'}: {postData.credits} U-Points
              </Text>
            </View>
            <Text style={styles.transactionArrow}>→</Text>
          </TouchableOpacity>
        )}

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#FFC107" />
          </View>
        ) : (
          <ScrollView
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.chatContent}
            keyboardShouldPersistTaps="handled"
          >
            {messages.length === 0 ? (
              <View style={styles.emptyChatContainer}>
                <Text style={styles.emptyChatText}>
                  This is the beginning of your conversation with {contact}.
                </Text>
              </View>
            ) : (
              messages.map((m) => (
                <View
                  key={m.id}
                  style={[
                    styles.messageRow,
                    isMyMessage(m) ? styles.messageRowRight : styles.messageRowLeft,
                  ]}
                >
                  <View style={[
                    styles.bubble, 
                    isMyMessage(m) ? styles.bubbleMe : styles.bubbleThem
                  ]}>
                    <Text style={isMyMessage(m) ? styles.textMe : styles.textThem}>
                      {m.content}
                    </Text>
                    <Text style={isMyMessage(m) ? styles.smallTimeMe : styles.smallTimeThem}>
                      {formatTime(m.created_at)}
                    </Text>
                  </View>
                </View>
              ))
            )}
            <View style={{ height: 20 }} />
          </ScrollView>
        )}

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor="#9aa4b2"
            value={text}
            onChangeText={setText}
            returnKeyType="send"
            onSubmitEditing={handleSendMessage}
            editable={!sending}
          />

          <TouchableOpacity 
            style={[styles.sendBtn, sending && styles.sendBtnDisabled]} 
            onPress={handleSendMessage}
            disabled={sending}
          >
            {sending ? (
              <ActivityIndicator size="small" color="#19191D" />
            ) : (
              <Text style={styles.sendIcon}>➤</Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: "#19191D",
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#19191D",
    borderBottomWidth: 1,
    borderColor: "#2A2A2E",
  },
  headerLeft: { 
    flexDirection: "row", 
    alignItems: "center",
    flex: 1,
  },
  iconTouch: { 
    paddingVertical: 4, 
    paddingRight: 10 
  },
  icon: { 
    fontSize: 24, 
    color: "#FFF" 
  },
  profile: { 
    flexDirection: "row", 
    alignItems: "center", 
    marginLeft: 10 
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 10,
  },
  avatar: {
    width: 40,
    height: 40,
    backgroundColor: "#2A2A2E",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  // ✅ Online Status Indicator
  onlineIndicator: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#19191D',
  },
  onlineIndicatorActive: {
    backgroundColor: '#10B981',
  },
  onlineIndicatorInactive: {
    backgroundColor: '#6B7280',
  },
  silhouetteHead: {
    width: 12, 
    height: 12, 
    borderRadius: 6, 
    backgroundColor: "#9aa4b2", 
    marginBottom: 2,
  },
  silhouetteBody: {
    width: 20, 
    height: 8, 
    borderRadius: 6, 
    backgroundColor: "#9aa4b2",
  },
  name: { 
    color: "#FFF", 
    fontSize: 16, 
    fontWeight: "700" 
  },
  status: { 
    fontSize: 11,
    fontWeight: '500',
  },
  creditBadge: {
    backgroundColor: "#FFC107",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  creditText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#19191D",
  },
  transactionBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2A2A2E",
    marginHorizontal: 16,
    marginVertical: 12,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FFC107",
  },
  transactionInfo: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFF",
    marginBottom: 4,
  },
  transactionSubtitle: {
    fontSize: 13,
    color: "#FFC107",
  },
  transactionArrow: {
    fontSize: 20,
    color: "#FFC107",
  },
  chatContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    flexGrow: 1,
  },
  emptyChatContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyChatText: {
    color: '#9aa4b2',
    textAlign: 'center',
    fontSize: 14,
  },
  messageRow: {
    marginBottom: 12,
    flexDirection: "row",
  },
  messageRowLeft: { 
    alignSelf: "flex-start" 
  },
  messageRowRight: { 
    alignSelf: "flex-end" 
  },
  bubble: {
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 14,
    maxWidth: "80%",
  },
  bubbleThem: { 
    backgroundColor: "#2A2A2E" 
  },
  bubbleMe: { 
    backgroundColor: "#FFC107" 
  },
  textThem: { 
    color: "#FFF", 
    fontSize: 15 
  },
  textMe: { 
    color: "#19191D", 
    fontSize: 15 
  },
  smallTimeThem: { 
    color: "rgba(255,255,255,0.7)", 
    fontSize: 11, 
    marginTop: 4, 
    alignSelf: 'flex-end' 
  },
  smallTimeMe: { 
    color: "rgba(25,25,29,0.7)", 
    fontSize: 11, 
    marginTop: 4, 
    alignSelf: 'flex-end' 
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 8 : 12,
    borderTopWidth: 1,
    borderColor: "#2A2A2E",
    backgroundColor: "#19191D",
  },
  input: {
    flex: 1,
    backgroundColor: "#2A2A2E",
    borderRadius: 24,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    paddingHorizontal: 16,
    fontSize: 16,
    color: "#FFF",
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFC107",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
  },
  sendBtnDisabled: {
    opacity: 0.6,
  },
  sendIcon: {
    color: "#19191D",
    fontSize: 18,
    fontWeight: "700",
  },
});