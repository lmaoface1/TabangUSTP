import { supabase } from '../lib/supabase';

// Get all requests with user profile info (excluding those with active transactions)
export const getRequests = async () => {
  try {
    const { data, error } = await supabase
      .from('requests')
      .select(`
        *,
        profiles:user_id (
          id,
          full_name,
          avatar_url,
          rating
        )
      `)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Filter out requests that already have pending or in_progress transactions
    const availableRequests = [];
    
    for (const request of data || []) {
      // Check if this request has any active transactions
      const { data: transactions } = await supabase
        .from('transactions')
        .select('id, status')
        .eq('request_id', request.id)
        .in('status', ['pending', 'in_progress']);

      // Only show requests without active transactions
      if (!transactions || transactions.length === 0) {
        availableRequests.push(request);
      }
    }

    return { data: availableRequests, error: null };
  } catch (error) {
    console.error('Error fetching requests:', error);
    return { data: null, error };
  }
};

// Create a new request
export const createRequest = async (requestData) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    const { data, error } = await supabase
      .from('requests')
      .insert([
        {
          user_id: user.id,
          title: requestData.title,
          description: requestData.description,
          time_needed: requestData.timeNeeded,
          category: requestData.category,
          credits: calculateCredits(requestData.timeNeeded),
          status: 'active'
        }
      ])
      .select()
      .single();

    if (error) throw error;

    // ✅ REMOVED: Database function call that doesn't exist
    // Notifications will be handled when someone accepts the request
    console.log('✅ Request created successfully:', data.id);

    return { data, error: null };
  } catch (error) {
    console.error('Error creating request:', error);
    return { data: null, error };
  }
};

// Get user's own requests
export const getUserRequests = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    const { data, error } = await supabase
      .from('requests')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching user requests:', error);
    return { data: null, error };
  }
};

// Update request status
export const updateRequestStatus = async (requestId, status) => {
  try {
    const { data, error } = await supabase
      .from('requests')
      .update({ status, updated_at: new Date() })
      .eq('id', requestId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error updating request status:', error);
    return { data: null, error };
  }
};

// Update request
export const updateRequest = async (requestId, updates) => {
  try {
    const { data, error } = await supabase
      .from('requests')
      .update({ ...updates, updated_at: new Date() })
      .eq('id', requestId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error updating request:', error);
    return { data: null, error };
  }
};

// Delete request with ownership verification
export const deleteRequest = async (requestId, userId) => {
  try {
    // First verify ownership
    const { data: request, error: fetchError } = await supabase
      .from('requests')
      .select('user_id')
      .eq('id', requestId)
      .single();

    if (fetchError) throw fetchError;
    
    if (request.user_id !== userId) {
      throw new Error('You can only delete your own requests');
    }

    // Check if there are any active transactions
    const { data: transactions } = await supabase
      .from('transactions')
      .select('id, status')
      .eq('request_id', requestId)
      .in('status', ['pending', 'in_progress']);

    if (transactions && transactions.length > 0) {
      throw new Error('Cannot delete request with active transactions');
    }

    // Delete the request
    const { error } = await supabase
      .from('requests')
      .delete()
      .eq('id', requestId);

    if (error) throw error;
    return { error: null, success: true };
  } catch (error) {
    console.error('Error deleting request:', error);
    return { error: error.message || 'Failed to delete request', success: false };
  }
};

// Helper function to calculate credits
function calculateCredits(timeNeeded) {
  const timeMap = {
    '1 hour': 1,
    '2 hours': 2,
    '3 hours': 3,
    '4 hours': 4,
    '5+ hours': 5,
  };
  return timeMap[timeNeeded] || 2;
}