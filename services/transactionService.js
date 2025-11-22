import { supabase } from '../lib/supabase';

// Get user's transactions
export const getTransactions = async (status = null) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    let query = supabase
      .from('transactions')
      .select(`
        *,
        requester:requester_id (
          id,
          full_name,
          avatar_url
        ),
        provider:provider_id (
          id,
          full_name,
          avatar_url
        ),
        ratings:transaction_ratings (
          id,
          rating,
          review,
          rater_id
        )
      `)
      .or(`requester_id.eq.${user.id},provider_id.eq.${user.id}`)
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query;

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return { data: null, error };
  }
};

// Create a new transaction (when user accepts a request/offer)
export const createTransaction = async (transactionData) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    const { data, error } = await supabase
      .from('transactions')
      .insert([{
        ...transactionData,
        status: 'pending',
        progress: 0,
      }])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error creating transaction:', error);
    return { data: null, error };
  }
};

// Accept a transaction (move to in_progress)
export const acceptTransaction = async (transactionId) => {
  try {
    const { data, error } = await supabase
      .from('transactions')
      .update({
        status: 'in_progress',
        started_at: new Date(),
        updated_at: new Date(),
      })
      .eq('id', transactionId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error accepting transaction:', error);
    return { data: null, error };
  }
};

// Update transaction progress
export const updateProgress = async (transactionId, progress) => {
  try {
    const { data, error } = await supabase
      .from('transactions')
      .update({
        progress: Math.min(100, Math.max(0, progress)),
        updated_at: new Date(),
      })
      .eq('id', transactionId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error updating progress:', error);
    return { data: null, error };
  }
};

// Complete a transaction
export const completeTransaction = async (transactionId) => {
  try {
    const { data, error } = await supabase
      .from('transactions')
      .update({
        status: 'completed',
        progress: 100,
        completed_at: new Date(),
        updated_at: new Date(),
      })
      .eq('id', transactionId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error completing transaction:', error);
    return { data: null, error };
  }
};

// Cancel a transaction
export const cancelTransaction = async (transactionId) => {
  try {
    const { data, error } = await supabase
      .from('transactions')
      .update({
        status: 'cancelled',
        updated_at: new Date(),
      })
      .eq('id', transactionId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error cancelling transaction:', error);
    return { data: null, error };
  }
};

// Rate a transaction
export const rateTransaction = async (transactionId, ratedUserId, rating, review = '') => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    const { data, error } = await supabase
      .from('transaction_ratings')
      .insert([{
        transaction_id: transactionId,
        rater_id: user.id,
        rated_id: ratedUserId,
        rating,
        review,
      }])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error rating transaction:', error);
    return { data: null, error };
  }
};

// Get user's average rating
export const getUserRating = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('rating, total_ratings')
      .eq('id', userId)
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching user rating:', error);
    return { data: null, error };
  }
};

// Calculate progress based on time duration
export const calculateProgress = (startedAt, timeDuration) => {
  if (!startedAt) return 0;

  const durationMap = {
    '1 hour': 60,
    '2 hours': 120,
    '3 hours': 180,
    '4 hours': 240,
    '5+ hours': 300,
  };

  const totalMinutes = durationMap[timeDuration] || 60;
  const startTime = new Date(startedAt).getTime();
  const currentTime = Date.now();
  const elapsedMinutes = (currentTime - startTime) / (1000 * 60);
  
  const progress = Math.min(100, Math.round((elapsedMinutes / totalMinutes) * 100));
  return progress;
};