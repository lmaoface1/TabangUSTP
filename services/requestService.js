import { supabase } from '../lib/supabase';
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

    const availableRequests = [];
    
    for (const request of data || []) {
      const { data: transactions } = await supabase
        .from('transactions')
        .select('id, status')
        .eq('request_id', request.id)
        .in('status', ['pending', 'in_progress']);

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
      .select();

    if (error) throw error;

    console.log('✅ Request created successfully:', data?.[0]?.id);

    return { data: data?.[0], error: null };
  } catch (error) {
    console.error('Error creating request:', error);
    return { data: null, error };
  }
};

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

export const updateRequestStatus = async (requestId, status) => {
  try {
    const { data, error } = await supabase
      .from('requests')
      .update({ status, updated_at: new Date() })
      .eq('id', requestId)
      .select();

    if (error) throw error;
    return { data: data?.[0], error: null };
  } catch (error) {
    console.error('Error updating request status:', error);
    return { data: null, error };
  }
};

export const updateRequest = async (requestId, updates) => {
  try {
    const { data, error } = await supabase
      .from('requests')
      .update({ ...updates, updated_at: new Date() })
      .eq('id', requestId)
      .select();

    if (error) throw error;
    return { data: data?.[0], error: null };
  } catch (error) {
    console.error('Error updating request:', error);
    return { data: null, error };
  }
};

export const deleteRequest = async (requestId, userId) => {
  try {
    const { data: request, error: fetchError } = await supabase
      .from('requests')
      .select('user_id')
      .eq('id', requestId);

    if (fetchError) throw fetchError;

    if (!request || request.length === 0) {
      throw new Error('Request not found');
    }
    
    if (request[0].user_id !== userId) {
      throw new Error('You can only delete your own requests');
    }

    const { data: transactions } = await supabase
      .from('transactions')
      .select('id, status')
      .eq('request_id', requestId)
      .in('status', ['pending', 'in_progress']);

    if (transactions && transactions.length > 0) {
      throw new Error('Cannot delete request with active transactions');
    }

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