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
  Linking,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { useAuth } from "../contexts/AuthContext";
import {
  getOrCreateConversation,
  getMessages,
  sendMessage,
  markMessagesAsRead,
  subscribeToMessages,
  unsubscribeFromMessages,
} from "../services/messageService";
import {
  createTransaction,
  validateCredits,
} from "../services/transactionService";
import { getUserCredits } from "../services/profileService";
import {
  getUserPresence,
  subscribeToPresence,
  unsubscribeFromPresence,
  formatLastSeen,
} from "../services/presenceService";
import {
  uploadMessageAttachment,
  formatFileSize,
  getFileIcon,
} from "../services/storageService";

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
  const [presence, setPresence] = useState(null);

  // 📎 File attachment states
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadingFile, setUploadingFile] = useState(false);

  // 🖼️ Image viewer states
  const [fullscreenImage, setFullscreenImage] = useState(null);
  const [showImageViewer, setShowImageViewer] = useState(false);

  const scrollRef = useRef(null);
  const subscriptionRef = useRef(null);
  const presenceSubRef = useRef(null);

  useEffect(() => {
    if (visible && otherUserId) {
      initializeConversation();
      checkUserCredits();
      loadUserPresence();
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

  const loadUserPresence = async () => {
    try {
      const { data, error } = await getUserPresence(otherUserId);
      if (!error && data) {
        setPresence(data);
        presenceSubRef.current = subscribeToPresence(
          otherUserId,
          (newPresence) => {
            setPresence(newPresence);
          }
        );
      }
    } catch (error) {
      console.error("Error loading presence:", error);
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

    const { data: conversation, error: convError } =
      await getOrCreateConversation(otherUserId);

    if (convError || !conversation) {
      console.error("Error getting conversation:", convError);
      setLoading(false);
      return;
    }

    setConversationId(conversation.id);

    const { data: messagesData, error: msgError } = await getMessages(
      conversation.id
    );

    if (!msgError && messagesData) {
      setMessages(messagesData);
      await markMessagesAsRead(conversation.id);
    }

    subscriptionRef.current = subscribeToMessages(
      conversation.id,
      (newMessage) => {
        setMessages((prev) => [...prev, newMessage]);
        markMessagesAsRead(conversation.id);
        setTimeout(
          () => scrollRef.current?.scrollToEnd({ animated: true }),
          50
        );
      }
    );

    setLoading(false);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: false }), 100);
  };

  const handleCreateTransaction = async (requestOrOffer) => {
    const isRequest = requestOrOffer.type === "request";
    const requiredCredits = requestOrOffer.credits;
    const isRequester = !isRequest;

    if (isRequester) {
      const { hasEnough, currentCredits } = await validateCredits(
        currentUser?.id,
        requiredCredits
      );

      if (!hasEnough) {
        Alert.alert(
          "Insufficient Credits",
          `You need ${requiredCredits} U-Points but have ${
            currentCredits || 0
          }.\n\nEarn more credits by completing services for others!`,
          [{ text: "OK" }]
        );
        setUserCredits(currentCredits || 0);
        return;
      }
    }

    Alert.alert(
      "Create Transaction",
      isRequester
        ? `You'll request this service for ${requiredCredits} U-Points. Credits will transfer when the service is completed.`
        : `You'll provide this service and earn ${requiredCredits} U-Points when completed.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: async () => {
            const transactionData = {
              request_id: isRequest ? requestOrOffer.id : null,
              offer_id: !isRequest ? requestOrOffer.id : null,
              requester_id: isRequester ? currentUser.id : otherUserId,
              provider_id: isRequester ? otherUserId : currentUser.id,
              title: requestOrOffer.title,
              description: requestOrOffer.description,
              time_duration:
                requestOrOffer.time_needed || requestOrOffer.time_available,
              credits: requiredCredits,
              status: "awaiting_approval",
            };

            const { data, error } = await createTransaction(transactionData);

            if (error) {
              if (error.code === "INSUFFICIENT_CREDITS") {
                Alert.alert("Insufficient Credits", error.message);
              } else {
                Alert.alert("Error", "Failed to create transaction");
              }
            } else {
              Alert.alert(
                "Success",
                "Transaction created! Check the Transactions tab to track progress.",
                [{ text: "OK" }]
              );
              checkUserCredits();
            }
          },
        },
      ]
    );
  };

  // 📎 Pick image from gallery
  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];

        // ✅ FIX: Determine proper MIME type from URI
        const uri = asset.uri;
        const extension = uri.split(".").pop()?.toLowerCase();
        let mimeType = "image/jpeg"; // default

        if (extension === "png") mimeType = "image/png";
        else if (extension === "gif") mimeType = "image/gif";
        else if (extension === "webp") mimeType = "image/webp";
        else if (extension === "jpg" || extension === "jpeg")
          mimeType = "image/jpeg";

        const file = {
          uri: asset.uri,
          name: asset.fileName || `image_${Date.now()}.jpg`,
          type: mimeType, // ✅ Use proper MIME type
          size: asset.fileSize || 0,
        };

        // Automatically send the image
        await sendImageDirectly(file);
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert("Error", "Failed to pick image");
    }
  };

  // 📎 Pick document/file
  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];

        // Check file size (max 10MB)
        if (asset.size > 10 * 1024 * 1024) {
          Alert.alert(
            "File Too Large",
            "Please select a file smaller than 10MB"
          );
          return;
        }

        setSelectedFile({
          uri: asset.uri,
          name: asset.name,
          type: asset.mimeType || "application/octet-stream",
          size: asset.size,
        });
      }
    } catch (error) {
      console.error("Error picking document:", error);
      Alert.alert("Error", "Failed to pick document");
    }
  };

  // 📎 Show attachment picker options
  const showAttachmentOptions = () => {
    Alert.alert("Attach File", "Choose an option", [
      { text: "Photo/Image", onPress: pickImage },
      { text: "Document", onPress: pickDocument },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  // 📎 Remove selected file
  const removeSelectedFile = () => {
    setSelectedFile(null);
  };

  // 📸 Send image directly without preview
  const sendImageDirectly = async (file) => {
    if (!conversationId || uploadingFile) return;

    setUploadingFile(true);

    const uploadResult = await uploadMessageAttachment(
      currentUser.id,
      file.uri,
      file.name,
      file.type
    );

    if (uploadResult.error) {
      Alert.alert("Upload Failed", "Could not upload image. Please try again.");
      setUploadingFile(false);
      return;
    }

    const { data, error } = await sendMessage(
      conversationId,
      "", // ✅ Send empty string (not null) to satisfy NOT NULL constraint
      otherUserId,
      currentUser.full_name || "Someone",
      uploadResult.url,
      uploadResult.fileName,
      uploadResult.fileType,
      uploadResult.fileSize
    );

    if (error) {
      console.error("Error sending image:", error);
      Alert.alert("Error", "Failed to send image. Please try again.");
    } else {
      setMessages((prev) => [
        ...prev,
        {
          ...data,
          sender: { id: currentUser.id },
        },
      ]);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
    }

    setUploadingFile(false);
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

    // Need either text or file
    if (!msgText && !selectedFile) return;
    if (sending || uploadingFile) return;
    if (!conversationId) return;

    setSending(true);
    setText("");

    let attachmentUrl = null;
    let attachmentName = null;
    let attachmentType = null;
    let attachmentSize = null;

    // Upload file if selected
    if (selectedFile) {
      setUploadingFile(true);

      const uploadResult = await uploadMessageAttachment(
        currentUser.id,
        selectedFile.uri,
        selectedFile.name,
        selectedFile.type
      );

      setUploadingFile(false);

      if (uploadResult.error) {
        Alert.alert(
          "Upload Failed",
          "Could not upload file. Please try again."
        );
        setSending(false);
        return;
      }

      attachmentUrl = uploadResult.url;
      attachmentName = uploadResult.fileName;
      attachmentType = uploadResult.fileType;
      attachmentSize = uploadResult.fileSize;

      setSelectedFile(null); // Clear selection
    }

    const { data, error } = await sendMessage(
      conversationId,
      msgText,
      otherUserId,
      currentUser.full_name || "Someone",
      attachmentUrl,
      attachmentName,
      attachmentType,
      attachmentSize
    );

    if (error) {
      console.error("Error sending message:", error);
      setText(msgText);
      if (selectedFile) {
        // Restore file selection if send failed
        Alert.alert("Error", "Failed to send message. Please try again.");
      }
    } else {
      setMessages((prev) => [
        ...prev,
        {
          ...data,
          sender: { id: currentUser.id },
        },
      ]);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
    }

    setSending(false);
  };

  // 📎 Open attachment in browser
  const openAttachment = (url) => {
    if (url) {
      Linking.openURL(url).catch((err) => {
        console.error("Failed to open URL:", err);
        Alert.alert("Error", "Could not open file");
      });
    }
  };

  // 🖼️ Open image in fullscreen viewer
  const openImageViewer = (imageUrl) => {
    setFullscreenImage(imageUrl);
    setShowImageViewer(true);
  };

  // 🖼️ Close image viewer
  const closeImageViewer = () => {
    setShowImageViewer(false);
    setFullscreenImage(null);
  };

  const isMyMessage = (message) => {
    return (
      message.sender_id === currentUser?.id ||
      message.sender?.id === currentUser?.id
    );
  };

  const getStatusDisplay = () => {
    if (!presence) return { text: "Offline", color: "#6B7280" };

    if (presence.is_online) {
      return { text: "Active now", color: "#10B981" };
    }

    return {
      text: formatLastSeen(presence.last_seen),
      color: "#9AA4B2",
    };
  };

  const statusDisplay = getStatusDisplay();

  // 📎 Render attachment in message bubble
  const renderAttachment = (message) => {
    if (!message.attachment_url) return null;

    const isImage = message.attachment_type?.startsWith("image/");
    const fileIcon = getFileIcon(message.attachment_type || "");

    if (isImage) {
      // Render image inline (like WhatsApp/iMessage)
      return (
        <TouchableOpacity
          style={styles.imageAttachmentContainer}
          onPress={() => openImageViewer(message.attachment_url)}
          activeOpacity={0.9}
        >
          <Image
            source={{ uri: message.attachment_url }}
            style={styles.inlineImage}
            resizeMode="cover"
          />
        </TouchableOpacity>
      );
    } else {
      // Render file as clickable attachment
      return (
        <TouchableOpacity
          style={styles.fileAttachmentContainer}
          onPress={() => openAttachment(message.attachment_url)}
          activeOpacity={0.7}
        >
          <View style={styles.fileAttachment}>
            <Text style={styles.fileIcon}>{fileIcon}</Text>
            <View style={styles.fileInfo}>
              <Text style={styles.fileName} numberOfLines={1}>
                {message.attachment_name || "File"}
              </Text>
              <Text style={styles.fileSize}>
                {message.attachment_size
                  ? formatFileSize(message.attachment_size)
                  : "File"}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      );
    }
  };

  return (
    <Modal
      animationType="slide"
      transparent={false}
      visible={visible}
      onRequestClose={onClose}
    >
      <SafeAreaView
        style={styles.screen}
        edges={["top", "left", "right", "bottom"]}
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity onPress={onClose} style={styles.iconTouch}>
              <Image
                source={require("../assets/left-arrow.png")}
                style={styles.icon}
              />
            </TouchableOpacity>

            <View style={styles.profile}>
              <View style={styles.avatarContainer}>
                {contactAvatar ? (
                  <Image
                    source={{ uri: contactAvatar }}
                    style={styles.avatarImage}
                  />
                ) : (
                  <View style={styles.avatar}>
                    <View style={styles.silhouetteHead} />
                    <View style={styles.silhouetteBody} />
                  </View>
                )}

                <View
                  style={[
                    styles.onlineIndicator,
                    presence?.is_online
                      ? styles.onlineIndicatorActive
                      : styles.onlineIndicatorInactive,
                  ]}
                />
              </View>

              <View>
                <Text style={styles.name}>{contact}</Text>
                <Text style={[styles.status, { color: statusDisplay.color }]}>
                  {statusDisplay.text}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.creditBadge}>
            <Text style={styles.creditText}>{userCredits} 💰</Text>
          </View>
        </View>

        {postData && (
          <TouchableOpacity
            style={styles.transactionBanner}
            onPress={() => handleCreateTransaction(postData)}
          >
            <View style={styles.transactionInfo}>
              <Text style={styles.transactionTitle}>{postData.title}</Text>
              <Text style={styles.transactionSubtitle}>
                {postData.type === "request"
                  ? "Accept & Earn"
                  : "Request Service"}
                : {postData.credits} U-Points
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
                    isMyMessage(m)
                      ? styles.messageRowRight
                      : styles.messageRowLeft,
                  ]}
                >
                  {/* Check if message has ONLY an image (no text) */}
                  {m.attachment_url &&
                  m.attachment_type?.startsWith("image/") &&
                  (!m.content || m.content.trim() === "") ? (
                    // Image-only message (no bubble, just image)
                    <TouchableOpacity
                      style={styles.imageOnlyContainer}
                      onPress={() => openImageViewer(m.attachment_url)}
                      activeOpacity={0.9}
                    >
                      <Image
                        source={{ uri: m.attachment_url }}
                        style={styles.inlineImage}
                        resizeMode="cover"
                      />
                      <Text
                        style={
                          isMyMessage(m)
                            ? styles.imageTimeMe
                            : styles.imageTimeThem
                        }
                      >
                        {formatTime(m.created_at)}
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    // Regular message bubble (with text and/or file attachment)
                    <View
                      style={[
                        styles.bubble,
                        isMyMessage(m) ? styles.bubbleMe : styles.bubbleThem,
                      ]}
                    >
                      {/* Show image inline if present */}
                      {m.attachment_url &&
                        m.attachment_type?.startsWith("image/") && (
                          <TouchableOpacity
                            style={styles.imageAttachmentContainer}
                            onPress={() => openImageViewer(m.attachment_url)}
                            activeOpacity={0.9}
                          >
                            <Image
                              source={{ uri: m.attachment_url }}
                              style={styles.inlineImage}
                              resizeMode="cover"
                            />
                          </TouchableOpacity>
                        )}

                      {/* Show file attachment for non-images */}
                      {m.attachment_url &&
                        !m.attachment_type?.startsWith("image/") && (
                          <TouchableOpacity
                            style={styles.fileAttachmentContainer}
                            onPress={() => openAttachment(m.attachment_url)}
                            activeOpacity={0.7}
                          >
                            <View style={styles.fileAttachment}>
                              <Text style={styles.fileIcon}>
                                {getFileIcon(m.attachment_type || "")}
                              </Text>
                              <View style={styles.fileInfo}>
                                <Text style={styles.fileName} numberOfLines={1}>
                                  {m.attachment_name || "File"}
                                </Text>
                                <Text style={styles.fileSize}>
                                  {m.attachment_size
                                    ? formatFileSize(m.attachment_size)
                                    : "File"}
                                </Text>
                              </View>
                            </View>
                          </TouchableOpacity>
                        )}

                      {m.content && m.content.trim() !== "" && (
                        <Text
                          style={
                            isMyMessage(m) ? styles.textMe : styles.textThem
                          }
                        >
                          {m.content}
                        </Text>
                      )}

                      <Text
                        style={
                          isMyMessage(m)
                            ? styles.smallTimeMe
                            : styles.smallTimeThem
                        }
                      >
                        {formatTime(m.created_at)}
                      </Text>
                    </View>
                  )}
                </View>
              ))
            )}
            <View style={{ height: 20 }} />
          </ScrollView>
        )}

        {/* 📎 Selected File Preview */}
        {selectedFile && (
          <View style={styles.selectedFileContainer}>
            <View style={styles.selectedFileContent}>
              <Text style={styles.selectedFileIcon}>
                {getFileIcon(selectedFile.type)}
              </Text>
              <View style={styles.selectedFileInfo}>
                <Text style={styles.selectedFileName} numberOfLines={1}>
                  {selectedFile.name}
                </Text>
                <Text style={styles.selectedFileSize}>
                  {formatFileSize(selectedFile.size)}
                </Text>
              </View>
              <TouchableOpacity
                onPress={removeSelectedFile}
                style={styles.removeFileBtn}
              >
                <Text style={styles.removeFileText}>✕</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.inputBar}>
          {/* 📎 Attachment Button */}
          <TouchableOpacity
            style={styles.attachBtn}
            onPress={showAttachmentOptions}
            disabled={sending || uploadingFile}
          >
            <Text style={styles.attachIcon}>📎</Text>
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor="#9aa4b2"
            value={text}
            onChangeText={setText}
            returnKeyType="send"
            onSubmitEditing={handleSendMessage}
            editable={!sending && !uploadingFile}
            multiline
            maxLength={1000}
          />

          <TouchableOpacity
            style={[
              styles.sendBtn,
              (sending || uploadingFile) && styles.sendBtnDisabled,
            ]}
            onPress={handleSendMessage}
            disabled={sending || uploadingFile}
          >
            {sending || uploadingFile ? (
              <ActivityIndicator size="small" color="#19191D" />
            ) : (
              <Text style={styles.sendIcon}>➤</Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* 🖼️ Fullscreen Image Viewer Modal */}
      <Modal
        visible={showImageViewer}
        transparent={true}
        animationType="fade"
        onRequestClose={closeImageViewer}
      >
        <View style={styles.imageViewerContainer}>
          {/* Close Button */}
          <TouchableOpacity
            style={styles.imageViewerCloseBtn}
            onPress={closeImageViewer}
          >
            <Text style={styles.imageViewerCloseText}>✕</Text>
          </TouchableOpacity>

          {/* Fullscreen Image */}
          <ScrollView
            contentContainerStyle={styles.imageViewerScrollContent}
            maximumZoomScale={3}
            minimumZoomScale={1}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
          >
            {fullscreenImage && (
              <Image
                source={{ uri: fullscreenImage }}
                style={styles.fullscreenImage}
                resizeMode="contain"
              />
            )}
          </ScrollView>

          {/* Tap to Close Hint */}
          <TouchableOpacity
            style={styles.imageViewerOverlay}
            onPress={closeImageViewer}
            activeOpacity={1}
          />
        </View>
      </Modal>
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
    justifyContent: "center",
    alignItems: "center",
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
    paddingRight: 10,
  },
  icon: {
    width: 20,
    height: 20,
    marginLeft: 5,
    marginRight: 10,
    tintColor: "#FFC107",
  },
  profile: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 10,
  },
  avatarContainer: {
    position: "relative",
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
  onlineIndicator: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#19191D",
  },
  onlineIndicatorActive: {
    backgroundColor: "#10B981",
  },
  onlineIndicatorInactive: {
    backgroundColor: "#6B7280",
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
    fontWeight: "700",
  },
  status: {
    fontSize: 11,
    fontWeight: "500",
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
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyChatText: {
    color: "#9aa4b2",
    textAlign: "center",
    fontSize: 14,
  },
  messageRow: {
    marginBottom: 12,
    flexDirection: "row",
  },
  messageRowLeft: {
    alignSelf: "flex-start",
  },
  messageRowRight: {
    alignSelf: "flex-end",
  },
  bubble: {
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 14,
    maxWidth: "80%",
  },
  bubbleThem: {
    backgroundColor: "#2A2A2E",
  },
  bubbleMe: {
    backgroundColor: "#FFC107",
  },
  textThem: {
    color: "#FFF",
    fontSize: 15,
  },
  textMe: {
    color: "#19191D",
    fontSize: 15,
  },
  smallTimeThem: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 11,
    marginTop: 4,
    alignSelf: "flex-end",
  },
  smallTimeMe: {
    color: "rgba(25,25,29,0.7)",
    fontSize: 11,
    marginTop: 4,
    alignSelf: "flex-end",
  },

  // 📎 Attachment Styles (Updated for inline images)
  imageAttachmentContainer: {
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 4,
  },
  inlineImage: {
    width: 240,
    height: 240,
    borderRadius: 12,
  },

  // Image-only message (no bubble)
  imageOnlyContainer: {
    maxWidth: "80%",
  },
  imageTimeMe: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 11,
    marginTop: 4,
    alignSelf: "flex-end",
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  imageTimeThem: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 11,
    marginTop: 4,
    alignSelf: "flex-start",
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },

  // File attachments (documents)
  fileAttachmentContainer: {
    marginBottom: 8,
  },
  fileAttachment: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.1)",
    padding: 12,
    borderRadius: 12,
    minWidth: 180,
  },
  fileIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  fileSize: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
  },

  // Selected File Preview
  selectedFileContainer: {
    backgroundColor: "#2A2A2E",
    borderTopWidth: 1,
    borderTopColor: "#3A3A3E",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  selectedFileContent: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1F1F23",
    padding: 10,
    borderRadius: 12,
  },
  selectedFileIcon: {
    fontSize: 28,
    marginRight: 10,
  },
  selectedFileInfo: {
    flex: 1,
  },
  selectedFileName: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  selectedFileSize: {
    color: "#9aa4b2",
    fontSize: 12,
  },
  removeFileBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#FFC107",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
  },
  removeFileText: {
    color: "#19191D",
    fontSize: 16,
    fontWeight: "700",
  },

  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === "ios" ? 8 : 12,
    borderTopWidth: 1,
    borderColor: "#2A2A2E",
    backgroundColor: "#19191D",
  },
  attachBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#2A2A2E",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  attachIcon: {
    fontSize: 20,
  },
  input: {
    flex: 1,
    backgroundColor: "#2A2A2E",
    borderRadius: 24,
    paddingVertical: Platform.OS === "ios" ? 12 : 8,
    paddingHorizontal: 16,
    fontSize: 16,
    color: "#FFF",
    maxHeight: 100,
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

  // 🖼️ Fullscreen Image Viewer Styles
  imageViewerContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.95)",
    justifyContent: "center",
    alignItems: "center",
  },
  imageViewerOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  imageViewerScrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    width: Dimensions.get("window").width,
    height: Dimensions.get("window").height,
  },
  fullscreenImage: {
    width: Dimensions.get("window").width,
    height: Dimensions.get("window").height,
    zIndex: 1,
  },
  imageViewerCloseBtn: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 999,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  imageViewerCloseText: {
    color: "#FFF",
    fontSize: 24,
    fontWeight: "700",
  },
});
