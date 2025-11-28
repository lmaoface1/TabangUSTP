import { supabase } from "../lib/supabase";
import {
  notifyTransactionCreated,
  notifyTransactionUpdate,
  notifyCreditsEarned,
  createNotification,
} from "./notificationService";

// Get user's transactions
export const getTransactions = async (status = null) => {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("No user logged in");

    let query = supabase
      .from("transactions")
      .select(
        `
        *,
        requester:requester_id (
          id,
          full_name,
          avatar_url,
          time_credits
        ),
        provider:provider_id (
          id,
          full_name,
          avatar_url,
          time_credits
        ),
        ratings:transaction_ratings (
          id,
          rating,
          review,
          rater_id
        )
      `
      )
      .or(`requester_id.eq.${user.id},provider_id.eq.${user.id}`)
      .order("created_at", { ascending: false });

    if (status) {
      query = query.eq("status", status);
    }

    const { data, error } = await query;

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return { data: null, error };
  }
};

// Validate if user has enough credits
export const validateCredits = async (userId, requiredCredits) => {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("time_credits")
      .eq("id", userId)
      .single();

    if (error) throw error;

    const hasEnough = data.time_credits >= requiredCredits;
    return {
      hasEnough,
      currentCredits: data.time_credits,
      error: null,
    };
  } catch (error) {
    console.error("Error validating credits:", error);
    return { hasEnough: false, currentCredits: 0, error };
  }
};

// Create a new transaction (when user initiates from browse/details)
// This creates a PENDING transaction that the PROVIDER must accept
export const createTransaction = async (transactionData) => {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("No user logged in");

    // Validate requester has enough credits
    const { hasEnough, currentCredits } = await validateCredits(
      transactionData.requester_id,
      transactionData.credits
    );

    if (!hasEnough) {
      return {
        data: null,
        error: {
          message: `Insufficient credits. Requester has ${currentCredits} but needs ${transactionData.credits}`,
          code: "INSUFFICIENT_CREDITS",
        },
      };
    }

    // Create transaction with PENDING status
    // The PROVIDER must accept before it moves to in_progress
    const { data, error } = await supabase
      .from("transactions")
      .insert([
        {
          ...transactionData,
          status: "pending", // ✅ STARTS AS PENDING
          progress: 0,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    // ✅ NOTIFICATION: Notify PROVIDER about new request
    // Provider will see "New Request" with Accept button
    await notifyTransactionCreated(data.provider_id, data.title, data.id);

    return { data, error: null };
  } catch (error) {
    console.error("Error creating transaction:", error);
    return { data: null, error };
  }
};

// Accept a transaction (move to in_progress) - NO CREDIT TRANSFER YET
// Only the PROVIDER can call this function
export const acceptTransaction = async (transactionId) => {
  try {
    // Get transaction details first
    const { data: transaction, error: txError } = await supabase
      .from("transactions")
      .select("requester_id, provider_id, credits, title")
      .eq("id", transactionId)
      .single();

    if (txError) throw txError;

    // Verify requester still has enough credits
    const { hasEnough, currentCredits } = await validateCredits(
      transaction.requester_id,
      transaction.credits
    );

    if (!hasEnough) {
      return {
        data: null,
        error: {
          message: `Requester has insufficient credits (${currentCredits}/${transaction.credits})`,
          code: "INSUFFICIENT_CREDITS",
        },
      };
    }

    // Update status to IN_PROGRESS (credits still not transferred)
    const { data, error } = await supabase
      .from("transactions")
      .update({
        status: "in_progress", // ✅ MOVES TO IN_PROGRESS
        started_at: new Date(),
        updated_at: new Date(),
      })
      .eq("id", transactionId)
      .select()
      .single();

    if (error) throw error;

    // ✅ NOTIFICATION: Notify REQUESTER that provider accepted
    await notifyTransactionUpdate(
      transaction.requester_id,
      transaction.title,
      "in_progress",
      transactionId
    );

    return { data, error: null };
  } catch (error) {
    console.error("Error accepting transaction:", error);
    return { data: null, error };
  }
};

// Update transaction progress
export const updateProgress = async (transactionId, progress) => {
  try {
    const { data, error } = await supabase
      .from("transactions")
      .update({
        progress: Math.min(100, Math.max(0, progress)),
        updated_at: new Date(),
      })
      .eq("id", transactionId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error("Error updating progress:", error);
    return { data: null, error };
  }
};

// Complete a transaction - THIS IS WHERE CREDITS TRANSFER
// Only the PROVIDER can mark as complete
export const completeTransaction = async (transactionId) => {
  try {
    console.log(`\n\n🏁 ========== COMPLETE TRANSACTION CALLED ==========`);
    console.log(`🕐 Timestamp: ${new Date().toISOString()}`);
    console.log(`🆔 Transaction ID: ${transactionId}`);

    // Get transaction details
    const { data: transaction, error: txError } = await supabase
      .from("transactions")
      .select("requester_id, provider_id, credits, status, title")
      .eq("id", transactionId)
      .single();

    if (txError) {
      console.error("❌ Error fetching transaction:", txError);
      throw txError;
    }

    console.log(`📋 Transaction Details:`, JSON.stringify(transaction, null, 2));

    // Check if already completed
    if (transaction.status === "completed") {
      console.log("⚠️ Transaction already completed, STOPPING");
      return { data: transaction, error: null };
    }

    console.log(`💸 Calling transfer_credits...`);

    // ✅ Call the database function to transfer credits
    const { data: transferResult, error: transferError } = await supabase.rpc(
      "transfer_credits",
      {
        from_user_id: transaction.requester_id,
        to_user_id: transaction.provider_id,
        amount: transaction.credits, // ✅ Use 'amount' as per your DB function
      }
    );

    console.log(`💰 Transfer Result:`, JSON.stringify(transferResult, null, 2));

    if (transferError) {
      console.error("❌ Transfer Error:", transferError);
      throw transferError;
    }

    console.log(`✅ Transfer successful, updating transaction status...`);

    // Update transaction status to COMPLETED
    const { data, error } = await supabase
      .from("transactions")
      .update({
        status: "completed",
        progress: 100,
        completed_at: new Date(),
        updated_at: new Date(),
      })
      .eq("id", transactionId)
      .select()
      .single();

    if (error) {
      console.error("❌ Error updating transaction:", error);
      throw error;
    }

    // ✅ NOTIFICATION 1: Notify REQUESTER that service is completed
    await notifyTransactionUpdate(
      transaction.requester_id,
      transaction.title,
      "completed",
      transactionId
    );

    // ✅ NOTIFICATION 2: Notify PROVIDER they earned credits
    await notifyCreditsEarned(
      transaction.provider_id,
      transaction.credits,
      `Completed: ${transaction.title}`
    );

    console.log(`✅ Transaction completed with notifications sent`);
    console.log(`🏁 ========== COMPLETE TRANSACTION FINISHED ==========\n\n`);

    return { data, error: null };
  } catch (error) {
    console.error("❌ CRITICAL ERROR in completeTransaction:", error);
    return { data: null, error };
  }
};

// Cancel a transaction - NO CREDIT TRANSFER (nothing was deducted yet)
// Can be called by either REQUESTER or PROVIDER
export const cancelTransaction = async (transactionId) => {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("No user logged in");

    // Get transaction to notify the other user
    const { data: tx, error: fetchError } = await supabase
      .from("transactions")
      .select("requester_id, provider_id, title")
      .eq("id", transactionId)
      .single();

    if (fetchError) {
      console.error(
        "Could not fetch transaction to notify on cancel",
        fetchError
      );
    }

    const { data, error } = await supabase
      .from("transactions")
      .update({
        status: "cancelled",
        updated_at: new Date(),
      })
      .eq("id", transactionId)
      .select()
      .single();

    if (error) throw error;

    // ✅ NOTIFICATION: Notify the other user about cancellation
    if (tx) {
      const otherUserId =
        user.id === tx.requester_id ? tx.provider_id : tx.requester_id;
      await createNotification(
        otherUserId,
        "Transaction Cancelled ❌",
        `The transaction for "${tx.title}" has been cancelled.`,
        "transaction",
        transactionId
      );
    }

    return { data, error: null };
  } catch (error) {
    console.error("Error cancelling transaction:", error);
    return { data: null, error };
  }
};

// Rate a transaction
// Only the REQUESTER can rate the PROVIDER
export const rateTransaction = async (
  transactionId,
  ratedUserId,
  rating,
  review = ""
) => {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("No user logged in");

    const { data, error } = await supabase
      .from("transaction_ratings")
      .insert([
        {
          transaction_id: transactionId,
          rater_id: user.id,
          rated_id: ratedUserId,
          rating,
          review,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    // Update provider's average rating
    await updateUserRating(ratedUserId);

    // ✅ NOTIFICATION: Notify user they received a rating
    await createNotification(
      ratedUserId,
      `You received a ${rating}-star rating! ⭐`,
      review || "A user rated your completed service.",
      "transaction",
      transactionId
    );

    return { data, error: null };
  } catch (error) {
    console.error("Error rating transaction:", error);
    return { data: null, error };
  }
};

// Update user's average rating
const updateUserRating = async (userId) => {
  try {
    // Get all ratings for this user
    const { data: ratings, error } = await supabase
      .from("transaction_ratings")
      .select("rating")
      .eq("rated_id", userId);

    if (error) throw error;

    if (ratings && ratings.length > 0) {
      const totalRating = ratings.reduce((sum, r) => sum + r.rating, 0);
      const avgRating = totalRating / ratings.length;

      await supabase
        .from("profiles")
        .update({
          rating: avgRating,
          total_ratings: ratings.length,
          updated_at: new Date(),
        })
        .eq("id", userId);
    }

    return { success: true };
  } catch (error) {
    console.error("Error updating user rating:", error);
    return { success: false };
  }
};

// Get user's average rating
export const getUserRating = async (userId) => {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("rating, total_ratings")
      .eq("id", userId)
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error("Error fetching user rating:", error);
    return { data: null, error };
  }
};

// Calculate progress based on time duration
export const calculateProgress = (startedAt, timeDuration) => {
  if (!startedAt) return 0;

  const durationMap = {
    "1 hour": 60,
    "2 hours": 120,
    "3 hours": 180,
    "4 hours": 240,
    "5+ hours": 300,
  };

  const totalMinutes = durationMap[timeDuration] || 60;
  const startTime = new Date(startedAt).getTime();
  const currentTime = Date.now();
  const elapsedMinutes = (currentTime - startTime) / (1000 * 60);

  const progress = Math.min(
    100,
    Math.round((elapsedMinutes / totalMinutes) * 100)
  );
  return progress;
};