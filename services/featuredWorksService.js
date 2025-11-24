import { supabase } from '../lib/supabase';
import { uploadFeaturedWork, deleteFeaturedWork as deleteFromStorage } from './storageService';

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

// Add featured work (uploads to storage THEN saves to database)
export const addFeaturedWork = async (imageUri, title = '', description = '') => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    console.log('📸 Uploading featured work image to Supabase Storage...');

    // STEP 1: Upload image to Supabase Storage
    const { url, error: uploadError } = await uploadFeaturedWork(user.id, imageUri);
    
    if (uploadError) {
      console.error('❌ Upload failed:', uploadError);
      throw uploadError;
    }

    console.log('✅ Image uploaded successfully:', url);

    // STEP 2: Get current max order
    const { data: existing } = await supabase
      .from('featured_works')
      .select('display_order')
      .eq('user_id', user.id)
      .order('display_order', { ascending: false })
      .limit(1);

    const nextOrder = existing && existing.length > 0 ? existing[0].display_order + 1 : 0;

    console.log('💾 Saving to database with URL:', url);

    // STEP 3: Save the Supabase Storage URL to database
    const { data, error } = await supabase
      .from('featured_works')
      .insert([
        {
          user_id: user.id,
          image_url: url, // ← This is now a Supabase Storage URL!
          title,
          description,
          display_order: nextOrder
        }
      ])
      .select()
      .single();

    if (error) throw error;

    console.log('✅ Featured work saved successfully');
    return { data, error: null };
  } catch (error) {
    console.error('❌ Error adding featured work:', error);
    return { data: null, error };
  }
};

// Delete featured work (removes from storage AND database)
export const deleteFeaturedWork = async (workId) => {
  try {
    // STEP 1: Get the work to find its image URL
    const { data: work, error: fetchError } = await supabase
      .from('featured_works')
      .select('image_url')
      .eq('id', workId)
      .single();

    if (fetchError) throw fetchError;

    // STEP 2: Delete from Supabase Storage
    if (work.image_url) {
      console.log('🗑️ Deleting image from storage:', work.image_url);
      const { error: storageError } = await deleteFromStorage(work.image_url);
      if (storageError) {
        console.warn('Warning: Failed to delete image from storage:', storageError);
        // Continue anyway to delete from database
      }
    }

    // STEP 3: Delete from database
    const { error } = await supabase
      .from('featured_works')
      .delete()
      .eq('id', workId);

    if (error) throw error;

    console.log('✅ Featured work deleted successfully');
    return { error: null };
  } catch (error) {
    console.error('❌ Error deleting featured work:', error);
    return { error };
  }
};

// Update featured work order
export const updateWorkOrder = async (workId, newOrder) => {
  try {
    const { data, error } = await supabase
      .from('featured_works')
      .update({ display_order: newOrder })
      .eq('id', workId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error updating work order:', error);
    return { data: null, error };
  }
};