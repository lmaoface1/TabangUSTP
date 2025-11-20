import { supabase } from '../lib/supabase';

// Get user's featured works
export const getFeaturedWorks = async (userId = null) => {
  try {
    let query = supabase
      .from('featured_works')
      .select('*')
      .order('display_order', { ascending: true });

    if (userId) {
      query = query.eq('user_id', userId);
    } else {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user logged in');
      query = query.eq('user_id', user.id);
    }

    const { data, error } = await query;

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching featured works:', error);
    return { data: null, error };
  }
};

// Add featured work
export const addFeaturedWork = async (imageUrl, title = '', description = '') => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    // Get current max order
    const { data: existing } = await supabase
      .from('featured_works')
      .select('display_order')
      .eq('user_id', user.id)
      .order('display_order', { ascending: false })
      .limit(1);

    const nextOrder = existing && existing.length > 0 ? existing[0].display_order + 1 : 0;

    const { data, error } = await supabase
      .from('featured_works')
      .insert([
        {
          user_id: user.id,
          image_url: imageUrl,
          title,
          description,
          display_order: nextOrder
        }
      ])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error adding featured work:', error);
    return { data: null, error };
  }
};

// Delete featured work
export const deleteFeaturedWork = async (workId) => {
  try {
    const { error } = await supabase
      .from('featured_works')
      .delete()
      .eq('id', workId);

    if (error) throw error;
    return { error: null };
  } catch (error) {
    console.error('Error deleting featured work:', error);
    return { error };
  }
};