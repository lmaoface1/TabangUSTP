"use client"

import React, { useState } from "react"
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native"
import Messages from "../components/messages" // updated path to project-level components

export default function Transact() {
  const [activeTab, setActiveTab] = useState("pending")
  const [showMessages, setShowMessages] = useState(false)
  const [messageTarget, setMessageTarget] = useState(null) // <-- added

  const providerNames = ["John Samblacenio", "Jan Mark Torres", "James Patrick Olaivar", "Von Ivann Lagumabay"]

  const transactions = {
    pending: [
      {
        id: 1,
        title: "Math Tutoring",
        provider: `with ${providerNames[0]}`,
        description: "Waiting for James to confirm availability",
        status: "Pending",
        icon: "🕐",
      },
      {
        id: 4,
        title: "Web Development Course",
        provider: `with ${providerNames[1]}`,
        description: "Awaiting payment confirmation",
        status: "Pending",
        icon: "🕐",
      },
      {
        id: 7,
        title: "Photography Session",
        provider: `with ${providerNames[2]}`,
        description: "Waiting for date confirmation",
        status: "Pending",
        icon: "🕐",
      },
    ],
    inProgress: [
      {
        id: 2,
        title: "Graphic Design Help",
        provider: `with ${providerNames[3]}`,
        progress: 60,
        status: "In progress",
        icon: "⚙️",
      },
      {
        id: 5,
        title: "Video Editing Project",
        provider: `with ${providerNames[0]}`,
        progress: 35,
        status: "In progress",
        icon: "⚙️",
      },
      {
        id: 8,
        title: "UI/UX Design",
        provider: `with ${providerNames[1]}`,
        progress: 75,
        status: "In progress",
        icon: "⚙️",
      },
    ],
    completed: [
      {
        id: 3,
        title: "Digital Art",
        provider: `with ${providerNames[2]}`,
        completedDate: "Oct 19, 2025",
        credits: "2 Time Credits earned",
        rating: 4,
        status: "Completed",
        icon: "✅",
      },
      {
        id: 6,
        title: "Logo Design",
        provider: `with ${providerNames[3]}`,
        completedDate: "Oct 15, 2025",
        credits: "3 Time Credits earned",
        rating: 5,
        status: "Completed",
        icon: "✅",
      },
      {
        id: 9,
        title: "Content Writing",
        provider: `with ${providerNames[0]}`,
        completedDate: "Oct 10, 2025",
        credits: "1 Time Credit earned",
        rating: 5,
        status: "Completed",
        icon: "✅",
      },
    ],
  }


  const allChats = Object.values(transactions)
    .flat()
    .map((t) => ({
      id: t.id,
      title: t.title,
      provider: t.provider,
      lastMessage: t.description ?? (t.progress ? `${t.progress}% completed` : t.status),
    }))

  
  const getCurrentTransactions = () => {
    switch (activeTab) {
      case "pending":
        return transactions.pending
      case "inProgress":
        return transactions.inProgress
      case "completed":
        return transactions.completed
      default:
        return []
    }
  }

  // Render star rating
  const renderStars = (rating) => {
    return (
      <View style={styles.starsContainer}>
        {[...Array(5)].map((_, i) => (
          <Text key={i} style={styles.star}>
            {i < rating ? "⭐" : "☆"}
          </Text>
        ))}
      </View>
    )
  }

  // Render progress bar
  const renderProgressBar = (progress) => {
    return (
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { width: `${progress}%` }]} />
      </View>
    )
  }

  // Render transaction card based on status
  const renderCard = (transaction) => {
    return (
      <View key={transaction.id} style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.titleSection}>
            <Text style={styles.icon}>{transaction.icon}</Text>
            <View>
              <Text style={styles.cardTitle}>{transaction.title}</Text>
              <Text style={styles.provider}>{transaction.provider}</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, getStatusBadgeColor(transaction.status)]}>
            <Text style={styles.statusText}>{transaction.status}</Text>
          </View>
        </View>

        {/* Pending Card Content */}
        {transaction.status === "Pending" && (
          <>
            <Text style={styles.description}>{transaction.description}</Text>
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => {
                  // open messages overlay directly for this provider
                  setMessageTarget(transaction.provider)
                  setShowMessages(true)
                }}
              >
                <Text style={styles.buttonText}>Send Message</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* In Progress Card Content */}
        {transaction.status === "In progress" && (
          <>
            <Text style={styles.progressLabel}>Progress</Text>
            {renderProgressBar(transaction.progress)}
            <Text style={styles.progressText}>{transaction.progress}%</Text>
            <TouchableOpacity style={styles.completeButton}>
              <Text style={styles.completeButtonText}>✓ Mark as Complete</Text>
            </TouchableOpacity>
          </>
        )}

        {/* Completed Card Content */}
        {transaction.status === "Completed" && (
          <>
            <Text style={styles.completedInfo}>
              Completed on {transaction.completedDate} • {transaction.credits}
            </Text>
            <Text style={styles.ratingLabel}>Rating:</Text>
            {renderStars(transaction.rating)}
          </>
        )}
      </View>
    )
  }

  // Get status badge colors based on transaction status
  const getStatusBadgeColor = (status) => {
    switch (status) {
      case "Pending":
        return { backgroundColor: "#FF9800" } // Orange
      case "In progress":
        return { backgroundColor: "#2196F3" } // Blue
      case "Completed":
        return { backgroundColor: "#4CAF50" } // Green
      default:
        return { backgroundColor: "#999" }
    }
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Transactions</Text>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "pending" && styles.activeTab]}
          onPress={() => setActiveTab("pending")}
        >
          <Text style={[styles.tabText, activeTab === "pending" && styles.activeTabText]}>Pending</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "inProgress" && styles.activeTab]}
          onPress={() => setActiveTab("inProgress")}
        >
          <Text style={[styles.tabText, activeTab === "inProgress" && styles.activeTabText]}>In progress</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "completed" && styles.activeTab]}
          onPress={() => setActiveTab("completed")}
        >
          <Text style={[styles.tabText, activeTab === "completed" && styles.activeTabText]}>Complete</Text>
        </TouchableOpacity>
      </View>

      {/* Transaction Cards */}
      <ScrollView style={styles.cardsContainer}>
        {transactions[activeTab === "inProgress" ? "inProgress" : activeTab].map((transaction) =>
          renderCard(transaction),
        )}
      </ScrollView>

      {/* Messages overlay */}
      {showMessages && (
        <Messages
          onClose={() => {
            setShowMessages(false)
            setMessageTarget(null)
          }}
          users={providerNames}
          chats={allChats}
          initialUser={messageTarget} // <-- pass initial user to open convo directly
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#000",
  },
  tabContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 15,
    gap: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#e0e0e0",
  },
  activeTab: {
    backgroundColor: "#333",
  },
  tabText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  activeTabText: {
    color: "#fff",
  },
  cardsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  titleSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  icon: {
    fontSize: 28,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
  },
  provider: {
    fontSize: 13,
    color: "#666",
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 12,
    color: "#fff",
    fontWeight: "600",
  },
  description: {
    fontSize: 13,
    color: "#666",
    marginBottom: 12,
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 10,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: "#2196F3",
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#2196F3",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  cancelButton: {
    flex: 1,
    backgroundColor: "#E57373",
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#E57373",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  cancelButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  progressLabel: {
    fontSize: 13,
    color: "#666",
    marginBottom: 8,
    fontWeight: "600",
  },
  progressContainer: {
    height: 8,
    backgroundColor: "#e0e0e0",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#2196F3",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: "#666",
    marginBottom: 12,
  },
  completeButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#4CAF50",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  completeButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  completedInfo: {
    fontSize: 13,
    color: "#666",
    marginBottom: 12,
  },
  ratingLabel: {
    fontSize: 13,
    color: "#666",
    marginBottom: 8,
    fontWeight: "600",
  },
  starsContainer: {
    flexDirection: "row",
    gap: 4,
  },
  star: {
    fontSize: 18,
  },
})
