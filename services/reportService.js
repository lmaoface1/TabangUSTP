import { supabase } from '../lib/supabase';

// Report a user
export const reportUser = async (reportedUserId, reason, description = '') => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    const { data, error } = await supabase
      .from('reports')
      .insert([{
        reporter_id: user.id,
        reported_user_id: reportedUserId,
        reported_item_type: 'user',
        reason,
        description,
        status: 'pending',
      }])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error reporting user:', error);
    return { data: null, error };
  }
};

// Report a request
export const reportRequest = async (requestId, reason, description = '') => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    const { data, error } = await supabase
      .from('reports')
      .insert([{
        reporter_id: user.id,
        reported_item_type: 'request',
        reported_item_id: requestId,
        reason,
        description,
        status: 'pending',
      }])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error reporting request:', error);
    return { data: null, error };
  }
};

// Report an offer
export const reportOffer = async (offerId, reason, description = '') => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    const { data, error } = await supabase
      .from('reports')
      .insert([{
        reporter_id: user.id,
        reported_item_type: 'offer',
        reported_item_id: offerId,
        reason,
        description,
        status: 'pending',
      }])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error reporting offer:', error);
    return { data: null, error };
  }
};

// Get user's own reports
export const getMyReports = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    const { data, error } = await supabase
      .from('reports')
      .select(`
        *,
        reported_user:reported_user_id(id, full_name, avatar_url)
      `)
      .eq('reporter_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching reports:', error);
    return { data: null, error };
  }
};