import { supabase } from "../lib/supabase";

// Create a notification
// Database expects: (p_message, p_related_id, p_title, p_type, p_user_id)
export const createNotification = async (
  userId,  // This was missing in your RPC call
  title,
  message, 
  type,
  relatedId = null
) => {
  try {
    const { data, error } = await supabase.rpc('create_notification', {
      p_user_id: userId,    // Make sure this is included
      p_title: title,
      p_message: message,
      p_type: type,
      p_related_id: relatedId
    });

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error("❌ Error creating notification:", error);
    
    // If RPC fails, try direct insert as fallback
    console.log("⚠️ Attempting fallback: direct insert");
    try {
      const { data: fallbackData, error: fallbackError } = await supabase
        .from("notifications")
        .insert([{
          user_id: userId,
          title: title,
          message: message,
          type: type,
          related_id: relatedId,
          is_read: false
        }])
        .select()
        .single();
      
      if (fallbackError) throw fallbackError;
      console.log("✅ Fallback insert succeeded");
      return { data: fallbackData, error: null };
    } catch (fallbackErr) {
      console.error("❌ Fallback also failed:", fallbackErr);
      return { data: null, error: fallbackErr };
    }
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
    recipientId,  // userId
    "New Message", // title
    `${senderName}: ${messagePreview.substring(0, 50)}${messagePreview.length > 50 ? "..." : ""}`, // message
    "message", // type
    null // relatedId
  );
};

// Helper: Notify when a transaction is created (request accepted)
export const notifyTransactionCreated = async (
  recipientId,
  transactionTitle,
  transactionId
) => {
  return await createNotification(
    recipientId, // userId
    "Request Accepted! 🎉", // title  
    `Your request "${transactionTitle}" has been accepted`, // message
    "transaction", // type
    transactionId // relatedId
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
    recipientId, // userId
    "Transaction Update", // title
    statusMessages[newStatus] || `"${transactionTitle}" status changed`, // message
    "transaction", // type
    transactionId // relatedId
  );
};

// Helper: Notify when someone accepts your offer
export const notifyOfferAccepted = async (
  providerId,
  requesterName,
  offerTitle
) => {
  return await createNotification(
    providerId, // userId
    "Someone needs your help! 🤝", // title
    `${requesterName} accepted your offer "${offerTitle}"`, // message
    "offer", // type
    null // relatedId
  );
};

// Helper: Notify when a new request matches your skills
export const notifyMatchingRequest = async (
  userId,
  requestTitle,
  requestId
) => {
  return await createNotification(
    userId, // userId
    "New Request Matches Your Skills! 💡", // title
    `Check out: "${requestTitle}"`, // message
    "request", // type
    requestId // relatedId
  );
};

// Helper: Notify when credits are earned
export const notifyCreditsEarned = async (userId, creditsEarned, reason) => {
  return await createNotification(
    userId, // userId
    `Earned ${creditsEarned} Time Credit${creditsEarned > 1 ? "s" : ""}! 🎊`, // title
    reason, // message
    "credits", // type
    null // relatedId
  );
};