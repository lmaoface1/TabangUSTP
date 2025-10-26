"use client"

import React, { useState } from "react"
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native"

export default function Messages({ onClose, users = [], chats = [] }) {
  const [selectedUser, setSelectedUser] = useState(null)

  // simple hard-coded convo for demo (no persistence)
  const getConvoFor = (name) => [
    { id: 1, from: "them", text: `Hi ${name.split(" ")[0]}!` },
    { id: 2, from: "me", text: "Hello!" },
  ]

  const chat = chats && chats.length > 0
    ? chats[0]
    : {
        id: "1",
        title: users && users.length > 0 ? `Chat with ${users[0]}` : "No chats",
        provider: users && users.length > 0 ? users[0] : "",
        lastMessage: "No messages yet",
      }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        {selectedUser ? (
          <>
            <TouchableOpacity onPress={() => setSelectedUser(null)}>
              <Text style={styles.back}>Back</Text>
            </TouchableOpacity>
            <Text style={styles.title}>{selectedUser}</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.close}>Close</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.title}>Messages</Text>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <TouchableOpacity onPress={onClose}>
                <Text style={styles.close}>Close</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>

      {/* List or Conversation */}
      {selectedUser ? (
        <ScrollView style={styles.convo}>
          {getConvoFor(selectedUser).map((m) => (
            <View
              key={m.id}
              style={[
                styles.bubble,
                m.from === "me" ? styles.bubbleMe : styles.bubbleThem,
              ]}
            >
              <Text style={m.from === "me" ? styles.textMe : styles.textThem}>
                {m.text}
              </Text>
            </View>
          ))}
        </ScrollView>
      ) : (
        <TouchableOpacity
          style={styles.chatRow}
          onPress={() => {
            // open the specific user convo: prefer provider from chat, else first user
            const name = (chat.provider && chat.provider.trim()) || users[0] || "User"
            setSelectedUser(name)
          }}
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(chat.provider || users[0] || "U").split(" ").map(n => n[0]).slice(0,2).join("")}
            </Text>
          </View>
          <View style={styles.chatInfo}>
            <Text style={styles.chatTitle}>{chat.title}</Text>
            <Text style={styles.chatSnippet} numberOfLines={1}>{chat.lastMessage}</Text>
          </View>
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#fff",
    paddingTop: 40,
    zIndex: 999,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  title: { fontSize: 18, fontWeight: "700" },
  close: { color: "#2196F3", fontWeight: "600" },
  back: { color: "#2196F3", fontWeight: "600", marginRight: 8 },
  chatRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#e0e0e0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarText: { fontWeight: "700" },
  chatInfo: { flex: 1 },
  chatTitle: { fontSize: 16, fontWeight: "600" },
  chatSnippet: { fontSize: 13, color: "#666", marginTop: 4 },

  convo: {
    padding: 16,
  },
  bubble: {
    maxWidth: "80%",
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
  },
  bubbleThem: {
    backgroundColor: "#eee",
    alignSelf: "flex-start",
  },
  bubbleMe: {
    backgroundColor: "#2196F3",
    alignSelf: "flex-end",
  },
  textThem: { color: "#000" },
  textMe: { color: "#fff" },
})