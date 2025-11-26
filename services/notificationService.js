import { supabase } from "../lib/supabase";

// Create a notification
export const createNotification = async (
  userId,
  title,
  message,
  type,
  relatedId = null
) => {
  try {
    const { data, error } = await supabase.rpc('create_notification', {
      p_user_id: userId,
      p_title: title,
      p_message: message,
      p_type: type,
      p_related_id: relatedId
    });

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error("❌ Error creating notification:", error);
    return { data: null, error };
  }
};

// Get all notifications for a user
export const getNotifications = async (userId) => {
  try {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return { data: null, error };
  }
};

// Mark notification as read
export const markNotificationAsRead = async (notificationId) => {
  try {
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", notificationId);

    if (error) throw error;
    return { error: null };
  } catch (error) {
    console.error("Error marking notification as read:", error);
    return { error };
  }
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async (userId) => {
  try {
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", userId)
      .eq("is_read", false);

    if (error) throw error;
    return { error: null };
  } catch (error) {
    console.error("Error marking all notifications as read:", error);
    return { error };
  }
};

// Delete a notification
export const deleteNotification = async (notificationId) => {
  try {
    const { error } = await supabase
      .from("notifications")
      .delete()
      .eq("id", notificationId);

    if (error) throw error;
    return { error: null };
  } catch (error) {
    console.error("Error deleting notification:", error);
    return { error };
  }
};

// Helper: Notify when a new message is received
export const notifyNewMessage = async (recipientId, senderName, messagePreview) => {
  return await createNotification(
    recipientId,
    "New Message",
    `${senderName}: ${messagePreview.substring(0, 50)}${messagePreview.length > 50 ? "..." : ""}`,
    "message",
    null
  );
};

// Helper: Notify when a transaction is created (request accepted)
export const notifyTransactionCreated = async (
  recipientId,
  transactionTitle,
  transactionId
) => {
  return await createNotification(
    recipientId,
    "Request Accepted! 🎉",
    `Your request "${transactionTitle}" has been accepted`,
    "transaction",
    transactionId
  );
};

// Helper: Notify when a transaction status changes
export const notifyTransactionUpdate = async (
  recipientId,
  transactionTitle,
  newStatus,
  transactionId
) => {
  const statusMessages = {
    in_progress: `"${transactionTitle}" is now in progress`,
    completed: `"${transactionTitle}" has been completed! ✓`,
    cancelled: `"${transactionTitle}" was cancelled`,
  };

  return await createNotification(
    recipientId,
    "Transaction Update",
    statusMessages[newStatus] || `"${transactionTitle}" status changed`,
    "transaction",
    transactionId
  );
};

// Helper: Notify when someone accepts your offer
export const notifyOfferAccepted = async (
  providerId,
  requesterName,
  offerTitle
) => {
  return await createNotification(
    providerId,
    "Someone needs your help! 🤝",
    `${requesterName} accepted your offer "${offerTitle}"`,
    "offer",
    null
  );
};

// Helper: Notify when a new request matches your skills
export const notifyMatchingRequest = async (
  userId,
  requestTitle,
  requestId
) => {
  return await createNotification(
    userId,
    "New Request Matches Your Skills! 💡",
    `Check out: "${requestTitle}"`,
    "request",
    requestId
  );
};

// Helper: Notify when credits are earned
export const notifyCreditsEarned = async (userId, creditsEarned, reason) => {
  return await createNotification(
    userId,
    `Earned ${creditsEarned} Time Credit${creditsEarned > 1 ? "s" : ""}! 🎊`,
    reason,
    "credits",
    null
  );
};