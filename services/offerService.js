import { supabase } from '../lib/supabase';
export const getOffers = async () => {
  try {
    const { data, error } = await supabase
      .from('offers')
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

    const availableOffers = [];
    
    for (const offer of data || []) {
      const { data: transactions } = await supabase
        .from('transactions')
        .select('id, status')
        .eq('offer_id', offer.id)
        .in('status', ['pending', 'in_progress']);

      if (!transactions || transactions.length === 0) {
        availableOffers.push(offer);
      }
    }

    return { data: availableOffers, error: null };
  } catch (error) {
    console.error('Error fetching offers:', error);
    return { data: null, error };
  }
};

export const createOffer = async (offerData) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    const { data, error } = await supabase
      .from('offers')
      .insert([
        {
          user_id: user.id,
          skill_title: offerData.skillTitle,
          description: offerData.description,
          time_available: offerData.timeAvailable,
          category: offerData.category,
          credits: calculateCredits(offerData.timeAvailable),
          status: 'active'
        }
      ])
      .select();

    if (error) throw error;
    return { data: data?.[0], error: null };
  } catch (error) {
    console.error('Error creating offer:', error);
    return { data: null, error };
  }
};

export const getUserOffers = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    const { data, error } = await supabase
      .from('offers')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching user offers:', error);
    return { data: null, error };
  }
};

export const updateOfferStatus = async (offerId, status) => {
  try {
    const { data, error } = await supabase
      .from('offers')
      .update({ status, updated_at: new Date() })
      .eq('id', offerId)
      .select();

    if (error) throw error;
    return { data: data?.[0], error: null };
  } catch (error) {
    console.error('Error updating offer status:', error);
    return { data: null, error };
  }
};

export const updateOffer = async (offerId, updates) => {
  try {
    const { data, error } = await supabase
      .from('offers')
      .update({ ...updates, updated_at: new Date() })
      .eq('id', offerId)
      .select();

    if (error) throw error;
    return { data: data?.[0], error: null };
  } catch (error) {
    console.error('Error updating offer:', error);
    return { data: null, error };
  }
};

export const deleteOffer = async (offerId, userId) => {
  try {
    const { data: offer, error: fetchError } = await supabase
      .from('offers')
      .select('user_id')
      .eq('id', offerId);

    if (fetchError) throw fetchError;

    if (!offer || offer.length === 0) {
      throw new Error('Offer not found');
    }
    
    if (offer[0].user_id !== userId) {
      throw new Error('You can only delete your own offers');
    }

    const { data: transactions } = await supabase
      .from('transactions')
      .select('id, status')
      .eq('offer_id', offerId)
      .in('status', ['pending', 'in_progress']);

    if (transactions && transactions.length > 0) {
      throw new Error('Cannot delete offer with active transactions');
    }

    const { error } = await supabase
      .from('offers')
      .delete()
      .eq('id', offerId);

    if (error) throw error;
    return { error: null, success: true };
  } catch (error) {
    console.error('Error deleting offer:', error);
    return { error: error.message || 'Failed to delete offer', success: false };
  }
};

function calculateCredits(timeAvailable) {
  const timeMap = {
    '1 hour': 1,
    '2 hours': 2,
    '3 hours': 3,
    '4 hours': 4,
    '5+ hours': 5,
  };
  return timeMap[timeAvailable] || 2;
}