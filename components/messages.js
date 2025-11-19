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
    backgroundColor: "#19191D", 
    zIndex: 999,
    paddingTop: 44,
    paddingBottom: 62, 
  },
  flex: { flex: 1 },

  header: {
    height: 80,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#19191D",
    borderBottomWidth: 1,
    borderColor: "#2A2A2E", 
  },
  headerLeft: { flexDirection: "row", alignItems: "center" },
  iconTouch: { padding: 8 },
  icon: { fontSize: 20, color: "#FFFFFF" },

  profile: { flexDirection: "row", alignItems: "center", marginLeft: 6 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#2A2A2E", 
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } },
      android: { elevation: 2 },
    }),
  },

  silhouetteHead: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#9aa4b2", 
    marginBottom: 2,
  },
  silhouetteBody: {
    width: 28,
    height: 12,
    borderRadius: 8,
    backgroundColor: "#9aa4b2", 
  },

  title: { justifyContent: "center" },
  name: { fontSize: 18, fontWeight: "700", color: "#FFFFFF" }, 
  status: { fontSize: 12, color: "#9aa4b2", marginTop: 2 }, 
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
  bubbleThem: { backgroundColor: "#2A2A2E" }, 
  bubbleMe: { backgroundColor: "#FFC107" }, 

  textThem: { color: "#FFFFFF", fontSize: 17, lineHeight: 22 }, 
  textMe: { color: "#19191D", fontSize: 17, lineHeight: 22 },

  smallTimeThem: {
    marginTop: 8,
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.7)", 
    alignSelf: "flex-start",
  },
  smallTimeMe: {
    marginTop: 8,
    fontSize: 12,
    color: "rgba(25, 25, 29, 0.7)", 
    alignSelf: "flex-end",
  },

  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: "#2A2A2E", 
    backgroundColor: "#19191D", 
  },
  plusBtn: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    borderRadius: 12,
  },
  plus: { fontSize: 20, color: "#FFFFFF" },

  input: {
    flex: 1,
    backgroundColor: "#2A2A2E", 
    borderRadius: 28,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: "#FFFFFF", 
  },

  sendBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FFC107", 
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
    ...Platform.select({
      ios: { shadowColor: "#0b78ff", shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
      android: { elevation: 3 },
    }),
  },
  sendIcon: { color: "#19191D", fontSize: 18, fontWeight: "700" }, 
})