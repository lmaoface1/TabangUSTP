"use client"
import React, { useEffect, useRef, useState } from "react"
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, TextInput, Platform, Modal } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

export default function Messages({ visible, onClose, user }) {
  const contact = user?.name || "User";
  const [messages, setMessages] = useState([])
  const [text, setText] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    setMessages([]);
  }, [user]);

  const formatTime = (date) => {
    const h = date.getHours();
    const m = date.getMinutes().toString().padStart(2, "0");
    const ampm = h >= 12 ? "PM" : "AM";
    const hr = h % 12 === 0 ? 12 : h % 12;
    return `${hr}:${m} ${ampm}`;
  };

  const sendMessage = () => {
    const msgText = text.trim();
    if (!msgText) return;

    const now = new Date();
    const msg = {
      id: Date.now().toString(),
      from: "me",
      text: msgText,
      time: formatTime(now),
    };

    setMessages((prev) => [...prev, msg]);
    setText("");
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
  };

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
              <View style={styles.avatar}>
                <View style={styles.silhouetteHead} />
                <View style={styles.silhouetteBody} />
              </View>

              <View>
                <Text style={styles.name}>{contact}</Text>
                <Text style={styles.status}>Active now</Text>
              </View>
            </View>
          </View>
        </View>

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
                  m.from === "me" ? styles.messageRowRight : styles.messageRowLeft,
                ]}
              >
                <View style={[styles.bubble, m.from === "me" ? styles.bubbleMe : styles.bubbleThem]}>
                  <Text style={m.from === "me" ? styles.textMe : styles.textThem}>{m.text}</Text>
                  <Text style={m.from === "me" ? styles.smallTimeMe : styles.smallTimeThem}>
                    {m.time}
                  </Text>
                </View>
              </View>
            ))
          )}
          <View style={{ height: 20 }} />
        </ScrollView>

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor="#9aa4b2"
            value={text}
            onChangeText={setText}
            returnKeyType="send"
            onSubmitEditing={sendMessage}
          />

          <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
            <Text style={styles.sendIcon}>➤</Text>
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

  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#19191D",
    borderBottomWidth: 1,
    borderColor: "#2A2A2E",
  },

  headerLeft: { flexDirection: "row", alignItems: "center" },
  iconTouch: { paddingVertical: 4, paddingRight: 10 },
  icon: { fontSize: 24, color: "#FFF" },

  profile: { flexDirection: "row", alignItems: "center", marginLeft: 10 },
  avatar: {
    width: 40,
    height: 40,
    backgroundColor: "#2A2A2E",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  silhouetteHead: {
    width: 12, height: 12, borderRadius: 6, backgroundColor: "#9aa4b2", marginBottom: 2,
  },
  silhouetteBody: {
    width: 20, height: 8, borderRadius: 6, backgroundColor: "#9aa4b2",
  },

  name: { color: "#FFF", fontSize: 16, fontWeight: "700" },
  status: { color: "#9aa4b2", fontSize: 11 },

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
  messageRowLeft: { alignSelf: "flex-start" },
  messageRowRight: { alignSelf: "flex-end" },

  bubble: {
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 14,
    maxWidth: "80%",
  },
  bubbleThem: { backgroundColor: "#2A2A2E" },
  bubbleMe: { backgroundColor: "#FFC107" },

  textThem: { color: "#FFF", fontSize: 15 },
  textMe: { color: "#19191D", fontSize: 15 },

  smallTimeThem: { color: "rgba(255,255,255,0.7)", fontSize: 11, marginTop: 4, alignSelf: 'flex-end' },
  smallTimeMe: { color: "rgba(25,25,29,0.7)", fontSize: 11, marginTop: 4, alignSelf: 'flex-end' },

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
  sendIcon: {
    color: "#19191D",
    fontSize: 18,
    fontWeight: "700",
  },
});
