"use client"
import React, { useEffect, useRef, useState } from "react"
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, TextInput, Platform } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

export default function Messages({ onClose, initialUser = "John Smith" }) {
  const [contact, setContact] = useState(initialUser)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    setMessages([]);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: false }), 50);
  }, [contact]);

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
    <SafeAreaView style={styles.screen} edges={["top"]}>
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
      >
        {messages.map((m) => (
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
        ))}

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
  );
}

const styles = StyleSheet.create({
  screen: {
    position: "absolute",
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: "#19191D",
    flex: 1,
    zIndex: 1000,
  },

  header: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#19191D",
    borderBottomWidth: 1,
    borderColor: "#2A2A2E",
  },

  headerLeft: { flexDirection: "row", alignItems: "center" },
  iconTouch: { padding: 10 },
  icon: { fontSize: 22, color: "#FFF" },

  profile: { flexDirection: "row", alignItems: "center", marginLeft: 10 },
  avatar: {
    width: 48,
    height: 48,
    backgroundColor: "#2A2A2E",
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  silhouetteHead: {
    width: 14, height: 14, borderRadius: 7, backgroundColor: "#9aa4b2", marginBottom: 3,
  },
  silhouetteBody: {
    width: 24, height: 10, borderRadius: 8, backgroundColor: "#9aa4b2",
  },

  name: { color: "#FFF", fontSize: 18, fontWeight: "700" },
  status: { color: "#9aa4b2", fontSize: 12 },

  chatContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },

  messageRow: {
    marginBottom: 12,
    flexDirection: "row",
  },
  messageRowLeft: { alignSelf: "flex-start" },
  messageRowRight: { alignSelf: "flex-end" },

  bubble: {
    borderRadius: 22,
    paddingVertical: 12,
    paddingHorizontal: 16,
    maxWidth: "80%",
  },
  bubbleThem: { backgroundColor: "#2A2A2E" },
  bubbleMe: { backgroundColor: "#FFC107" },

  textThem: { color: "#FFF", fontSize: 16 },
  textMe: { color: "#19191D", fontSize: 16 },

  smallTimeThem: { color: "rgba(255,255,255,0.7)", fontSize: 12, marginTop: 6 },
  smallTimeMe: { color: "rgba(25,25,29,0.7)", fontSize: 12, marginTop: 6 },

  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: "#2A2A2E",
    backgroundColor: "#19191D",
  },

  input: {
    flex: 1,
    backgroundColor: "#2A2A2E",
    borderRadius: 24,
    paddingVertical: 10,
    paddingHorizontal: 16,
    fontSize: 16,
    color: "#FFF",
  },

  sendBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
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
