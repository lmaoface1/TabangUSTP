import { supabase } from "../lib/supabase";
import {
  notifyTransactionCreated,
  notifyTransactionUpdate,
  notifyCreditsEarned,
  createNotification,
} from "./notificationService";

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

export const validateCredits = async (userId, requiredCredits) => {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("time_credits")
      .eq("id", userId);

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    const profile = Array.isArray(data) ? data[0] : data;
    const hasEnough = (profile?.time_credits || 0) >= requiredCredits;
    return {
      hasEnough,
      currentCredits: profile?.time_credits || 0,
      error: null,
    };
  } catch (error) {
    console.error("Error validating credits:", error);
    return { hasEnough: false, currentCredits: 0, error };
  }
};

export const createTransaction = async (transactionData) => {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("No user logged in");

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

    const { data, error } = await supabase
      .from("transactions")
      .insert([
        {
          ...transactionData,
          status: "pending",
          progress: 0,
        },
      ])
      .select();

    if (error) throw error;

    const newTransaction = data[0];

    await notifyTransactionCreated(
      newTransaction.requester_id,
      newTransaction.title,
      newTransaction.id
    );

    return { data: newTransaction, error: null };
  } catch (error) {
    console.error("Error creating transaction:", error);
    return { data: null, error };
  }
};

// P2 accepts the request (moves to awaiting_approval)
export const acceptTransaction = async (transactionId) => {
  try {
    const { data: transaction, error: txError } = await supabase
      .from("transactions")
      .select("requester_id, provider_id, credits, title, status")
      .eq("id", transactionId);

    if (txError) throw txError;

    if (!transaction || transaction.length === 0) {
      throw new Error("Transaction not found");
    }
    const tx = transaction[0];

    // Check if transaction is still pending
    if (tx.status !== "pending") {
      return {
        data: null,
        error: {
          message: "Transaction is no longer available",
          code: "INVALID_STATUS",
        },
      };
    }

    const { hasEnough, currentCredits } = await validateCredits(
      tx.requester_id,
      tx.credits
    );

    if (!hasEnough) {
      return {
        data: null,
        error: {
          message: `Requester has insufficient credits (${currentCredits}/${tx.credits})`,
          code: "INSUFFICIENT_CREDITS",
        },
      };
    }

    // Update status to awaiting_approval (P2 accepts, waiting for P1)
    const { data, error } = await supabase
      .from("transactions")
      .update({
        status: "awaiting_approval",
        updated_at: new Date(),
      })
      .eq("id", transactionId)
      .select();

    if (error) throw error;

    // Notify P1 that their request was accepted
    await createNotification(
      tx.requester_id,
      "Request Accepted! 🎉",
      `${tx.provider?.full_name || 'Someone'} accepted your request "${tx.title}"`,
      "transaction",
      transactionId
    );

    return { data: data?.[0], error: null };
  } catch (error) {
    console.error("Error accepting transaction:", error);
    return { data: null, error };
  }
};

// P1 approves the help (moves to approved)
export const approveTransaction = async (transactionId) => {
  try {
    const { data: transaction, error: txError } = await supabase
      .from("transactions")
      .select("requester_id, provider_id, credits, title, status")
      .eq("id", transactionId);

    if (txError) throw txError;

    if (!transaction || transaction.length === 0) {
      throw new Error("Transaction not found");
    }
    const tx = transaction[0];

    // Check if transaction is in awaiting_approval status
    if (tx.status !== "awaiting_approval") {
      return {
        data: null,
        error: {
          message: "Transaction is not waiting for approval",
          code: "INVALID_STATUS",
        },
      };
    }

    // Update status to approved (P1 approved, P2 can now start)
    const { data, error } = await supabase
      .from("transactions")
      .update({
        status: "approved",
        updated_at: new Date(),
      })
      .eq("id", transactionId)
      .select();

    if (error) throw error;

    // Notify P2 that their help was approved
    await createNotification(
      tx.provider_id,
      "Help Approved! ✅",
      `${tx.requester?.full_name || 'The requester'} approved your help for "${tx.title}"`,
      "transaction",
      transactionId
    );

    return { data: data?.[0], error: null };
  } catch (error) {
    console.error("Error approving transaction:", error);
    return { data: null, error };
  }
};

// P2 starts the service (moves to in_progress)
export const startService = async (transactionId) => {
  try {
    const { data: transaction, error: txError } = await supabase
      .from("transactions")
      .select("requester_id, provider_id, credits, title, status")
      .eq("id", transactionId);

    if (txError) throw txError;

    if (!transaction || transaction.length === 0) {
      throw new Error("Transaction not found");
    }
    const tx = transaction[0];

    // Check if transaction is approved (P1 has approved)
    if (tx.status !== "approved") {
      return {
        data: null,
        error: {
          message: "Transaction must be approved before starting service",
          code: "INVALID_STATUS",
        },
      };
    }

    const { data, error } = await supabase
      .from("transactions")
      .update({
        status: "in_progress",
        started_at: new Date(),
        updated_at: new Date(),
      })
      .eq("id", transactionId)
      .select();

    if (error) throw error;

    await notifyTransactionUpdate(
      tx.requester_id,
      tx.title,
      "in_progress",
      transactionId
    );

    return { data: data?.[0], error: null };
  } catch (error) {
    console.error("Error starting service:", error);
    return { data: null, error };
  }
};

export const updateProgress = async (transactionId, progress) => {
  try {
    const { data, error } = await supabase
      .from("transactions")
      .update({
        progress: Math.min(100, Math.max(0, progress)),
        updated_at: new Date(),
      })
      .eq("id", transactionId)
      .select();

    if (error) throw error;
    return { data: data?.[0], error: null };
  } catch (error) {
    console.error("Error updating progress:", error);
    return { data: null, error };
  }
};

export const completeTransaction = async (transactionId) => {
  try {
    console.log(`\n\n🏁 ========== COMPLETE TRANSACTION CALLED ==========`);
    console.log(`🕐 Timestamp: ${new Date().toISOString()}`);
    console.log(`🆔 Transaction ID: ${transactionId}`);

    const { data: transaction, error: txError } = await supabase
      .from("transactions")
      .select("requester_id, provider_id, credits, status, title")
      .eq("id", transactionId);

    if (txError) {
      console.error("❌ Error fetching transaction:", txError);
      throw txError;
    }

    if (!transaction || transaction.length === 0) {
      throw new Error("Transaction not found");
    }
    const tx = transaction[0];

    console.log(`📋 Transaction Details:`, JSON.stringify(tx, null, 2));

    if (tx.status === "completed") {
      console.log("⚠️ Transaction already completed, STOPPING");
      return { data: transaction, error: null };
    }

    console.log(`💸 Calling transfer_credits...`);

    // FIXED: Use the correct parameter names based on the error hint
    const { data: transferResult, error: transferError } = await supabase.rpc(
      "transfer_credits",
      {
        credit_amount: tx.credits,        // Changed from 'amount'
        from_user_id: tx.requester_id,
        to_user_id: tx.provider_id,
        transaction_id: transactionId     // Added transaction_id
      }
    );

    console.log(`💰 Transfer Result:`, JSON.stringify(transferResult, null, 2));

    if (transferError) {
      console.error("❌ Transfer Error:", transferError);
      throw transferError;
    }

    console.log(`✅ Transfer successful, updating transaction status...`);

    const { data, error } = await supabase
      .from("transactions")
      .update({
        status: "completed",
        progress: 100,
        completed_at: new Date(),
        updated_at: new Date(),
      })
      .eq("id", transactionId)
      .select();

    if (error) {
      console.error("❌ Error updating transaction:", error);
      throw error;
    }

    await notifyTransactionUpdate(
      tx.requester_id,
      tx.title,
      "completed",
      transactionId
    );

    await notifyCreditsEarned(
      tx.provider_id,
      tx.credits,
      `Completed: ${tx.title}`
    );

    console.log(`✅ Transaction completed with notifications sent`);
    console.log(`🏁 ========== COMPLETE TRANSACTION FINISHED ==========\n\n`);

    return { data: data?.[0], error: null };
  } catch (error) {
    console.error("❌ CRITICAL ERROR in completeTransaction:", error);
    return { data: null, error };
  }
};

export const cancelTransaction = async (transactionId) => {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("No user logged in");

    const { data: tx, error: fetchError } = await supabase
      .from("transactions")
      .select("requester_id, provider_id, title")
      .eq("id", transactionId);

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
      .select();

    if (error) throw error;

    if (tx && tx.length > 0) {
      const transaction = tx[0];
      const otherUserId =
        user.id === transaction.requester_id ? transaction.provider_id : transaction.requester_id;
      
      await createNotification(
        otherUserId,
        "Transaction Cancelled ❌",
        `The transaction for "${transaction.title}" has been cancelled.`,
        "transaction",
        transactionId
      );
    }

    return { data: data?.[0], error: null };
  } catch (error) {
    console.error("Error cancelling transaction:", error);
    return { data: null, error };
  }
};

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
      .select();

    if (error) throw error;

    await updateUserRating(ratedUserId);

    await createNotification(
      ratedUserId,
      `You received a ${rating}-star rating! ⭐`,
      review || "A user rated your completed service.",
      "transaction",
      transactionId
    );

    return { data: data?.[0], error: null };
  } catch (error) {
    console.error("Error rating transaction:", error);
    return { data: null, error };
  }
};

const updateUserRating = async (userId) => {
  try {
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

export const getUserRating = async (userId) => {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("rating, total_ratings")
      .eq("id", userId);

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    const profile = Array.isArray(data) ? data[0] : data;

    return { data: profile, error: null };
  } catch (error) {
    console.error("Error fetching user rating:", error);
    return { data: null, error };
  }
};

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