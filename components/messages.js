"use client"

import React, { useEffect, useRef, useState } from "react"
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native"

export default function Messages({ onClose, initialUser = "John Smith" }) {
  const [contact, setContact] = useState(initialUser)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState("")
  const [lastSentTime, setLastSentTime] = useState(null)
  const scrollRef = useRef(null)

  useEffect(() => {
    // larger, clearer example conversation
    setMessages([
      { id: "1", from: "them", text: "Hi", time: formatTime(new Date(Date.now() - 1000 * 60 * 20)) },
      { id: "2", from: "me", text: "What's up ninja?", time: formatTime(new Date(Date.now() - 1000 * 60 * 18)) },
    ])
    setLastSentTime(formatTime(new Date()))
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: false }), 50)
  }, [contact])

  const formatTime = (date) => {
    const h = date.getHours()
    const m = date.getMinutes().toString().padStart(2, "0")
    const ampm = h >= 12 ? "PM" : "AM"
    const hr = h % 12 === 0 ? 12 : h % 12
    return `${hr}:${m} ${ampm}`
  }

  const sendMessage = () => {
    const t = text.trim()
    if (!t) return
    const now = new Date()
    const msg = { id: Date.now().toString(), from: "me", text: t, time: formatTime(now) }
    setMessages((m) => [...m, msg])
    setLastSentTime(formatTime(now))
    setText("")
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50)
  }

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={onClose} style={styles.iconTouch}>
            <Text style={styles.icon}>←</Text>
          </TouchableOpacity>

          <View style={styles.profile}>
            <View style={styles.avatar}>
              {/* silhouette head + body (centered) */}
              <View style={styles.silhouetteHead} />
              <View style={styles.silhouetteBody} />
            </View>
            <View style={styles.title}>
              <Text style={styles.name}>{contact}</Text>
              <Text style={styles.status}>Active now</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.iconTouch}>
          <Text style={styles.icon}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {/* Chat area */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={86}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.chatContent}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((m, i) => (
            <View
              key={m.id}
              style={[
                styles.messageRow,
                m.from === "me" ? styles.messageRowRight : styles.messageRowLeft,
              ]}
            >
              <View style={[styles.bubble, m.from === "me" ? styles.bubbleMe : styles.bubbleThem]}>
                <Text style={m.from === "me" ? styles.textMe : styles.textThem}>{m.text}</Text>
                <Text style={m.from === "me" ? styles.smallTimeMe : styles.smallTimeThem}>{m.time}</Text>
              </View>

              {/* subtle spacing after each message */}
            </View>
          ))}

          {/* small footer spacing so last message isn't under input */}
          <View style={{ height: 18 }} />
        </ScrollView>

        {/* Bottom input bar */}
        <View style={styles.inputBar}>
          <TouchableOpacity style={styles.plusBtn}>
            <Text style={styles.plus}>＋</Text>
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor="#9aa4b2"
            value={text}
            onChangeText={setText}
            returnKeyType="send"
            onSubmitEditing={sendMessage}
            underlineColorAndroid="transparent"
          />

          <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
            <Text style={styles.sendIcon}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#f6f7f8",
    zIndex: 999,
    paddingTop: 44,
  },
  flex: { flex: 1 },

  header: {
    height: 80,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderColor: "#eef0f3",
  },
  headerLeft: { flexDirection: "row", alignItems: "center" },
  iconTouch: { padding: 8 },
  icon: { fontSize: 20, color: "#222" },

  profile: { flexDirection: "row", alignItems: "center", marginLeft: 6 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#eef6ff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } },
      android: { elevation: 2 },
    }),
  },

  // silhouette shapes (centered vertically)
  silhouetteHead: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#c7daf9",
    marginBottom: 2,
  },
  silhouetteBody: {
    width: 28,
    height: 12,
    borderRadius: 8,
    backgroundColor: "#c7daf9",
  },

  title: { justifyContent: "center" },
  name: { fontSize: 18, fontWeight: "700", color: "#111" },
  status: { fontSize: 12, color: "#7b8794", marginTop: 2 },

  chatContent: { padding: 20, paddingBottom: 12 },

  messageRow: { marginBottom: 12, flexDirection: "row", alignItems: "flex-end" },
  messageRowLeft: { alignSelf: "flex-start", justifyContent: "flex-start" },
  messageRowRight: { alignSelf: "flex-end", justifyContent: "flex-end" },

  bubble: {
    borderRadius: 22,
    paddingVertical: 14,
    paddingHorizontal: 16,
    maxWidth: "85%",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  bubbleThem: { backgroundColor: "#f2f4f6" },
  bubbleMe: { backgroundColor: "#0b78ff" },

  textThem: { color: "#111827", fontSize: 17, lineHeight: 22 },
  textMe: { color: "#ffffff", fontSize: 17, lineHeight: 22 },

  smallTimeThem: {
    marginTop: 8,
    fontSize: 12,
    color: "#9aa4b2",
    alignSelf: "flex-start",
  },
  smallTimeMe: {
    marginTop: 8,
    fontSize: 12,
    color: "rgba(255,255,255,0.85)",
    alignSelf: "flex-end",
  },

  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: "#eef0f3",
    backgroundColor: "#fff",
  },
  plusBtn: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    borderRadius: 12,
  },
  plus: { fontSize: 20, color: "#3b3b3b" },

  input: {
    flex: 1,
    backgroundColor: "#f5f7fa",
    borderRadius: 28,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: "#0f1720",
  },

  sendBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#0b78ff",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
    ...Platform.select({
      ios: { shadowColor: "#0b78ff", shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
      android: { elevation: 3 },
    }),
  },
  sendIcon: { color: "#fff", fontSize: 18, fontWeight: "700" },
})