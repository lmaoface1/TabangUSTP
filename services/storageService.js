import { supabase } from '../lib/supabase';
import { decode } from 'base64-arraybuffer';

/**
 * Convert file URI to base64 using fetch (works everywhere)
 */
const uriToBase64 = async (uri) => {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64data = reader.result.split(',')[1];
        resolve(base64data);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error('Error converting URI to base64:', error);
    throw error;
  }
};

/**
 * Upload avatar image to Supabase Storage
 * @param {string} userId - User's ID
 * @param {string} fileUri - Local file URI from ImagePicker
 * @returns {Promise<{url: string, error: null} | {url: null, error: Error}>}
 */
export const uploadAvatar = async (userId, fileUri) => {
  try {
    // Convert URI to base64
    const base64 = await uriToBase64(fileUri);

    // Get file extension
    const fileExt = fileUri.split('.').pop()?.toLowerCase() || 'jpg';
    const fileName = `${userId}/avatar.${fileExt}`;
    const contentType = getContentType(fileExt);

    // Convert base64 to ArrayBuffer
    const arrayBuffer = decode(base64);

    // Delete old avatar if exists
    try {
      await supabase.storage.from('avatars').remove([fileName]);
    } catch (err) {
      console.log('No existing avatar to delete');
    }

    // Upload new avatar
    const { data, error } = await supabase.storage
      .from('avatars')
      .upload(fileName, arrayBuffer, {
        contentType,
        upsert: true,
      });

    if (error) throw error;

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(fileName);

    return { url: publicUrl, error: null };
  } catch (error) {
    console.error('Error uploading avatar:', error);
    return { url: null, error };
  }
};

/**
 * Upload banner image to Supabase Storage
 * @param {string} userId - User's ID
 * @param {string} fileUri - Local file URI from ImagePicker
 * @returns {Promise<{url: string, error: null} | {url: null, error: Error}>}
 */
export const uploadBanner = async (userId, fileUri) => {
  try {
    const base64 = await uriToBase64(fileUri);

    const fileExt = fileUri.split('.').pop()?.toLowerCase() || 'jpg';
    const fileName = `${userId}/banner.${fileExt}`;
    const contentType = getContentType(fileExt);

    const arrayBuffer = decode(base64);

    try {
      await supabase.storage.from('banners').remove([fileName]);
    } catch (err) {
      console.log('No existing banner to delete');
    }

    const { data, error } = await supabase.storage
      .from('banners')
      .upload(fileName, arrayBuffer, {
        contentType,
        upsert: true,
      });

    if (error) throw error;

    const { data: { publicUrl } } = supabase.storage
      .from('banners')
      .getPublicUrl(fileName);

    return { url: publicUrl, error: null };
  } catch (error) {
    console.error('Error uploading banner:', error);
    return { url: null, error };
  }
};

/**
 * Upload featured work image to Supabase Storage
 * @param {string} userId - User's ID
 * @param {string} fileUri - Local file URI from ImagePicker
 * @returns {Promise<{url: string, fileName: string, error: null} | {url: null, fileName: null, error: Error}>}
 */
export const uploadFeaturedWork = async (userId, fileUri) => {
  try {
    const base64 = await uriToBase64(fileUri);

    const fileExt = fileUri.split('.').pop()?.toLowerCase() || 'jpg';
    const timestamp = Date.now();
    const fileName = `${userId}/work_${timestamp}.${fileExt}`;
    const contentType = getContentType(fileExt);

    const arrayBuffer = decode(base64);

    const { data, error } = await supabase.storage
      .from('featured-works')
      .upload(fileName, arrayBuffer, {
        contentType,
        upsert: false,
      });

    if (error) throw error;

    const { data: { publicUrl } } = supabase.storage
      .from('featured-works')
      .getPublicUrl(fileName);

    return { url: publicUrl, fileName, error: null };
  } catch (error) {
    console.error('Error uploading featured work:', error);
    return { url: null, fileName: null, error };
  }
};

/**
 * Delete featured work image from Supabase Storage
 * @param {string} imageUrl - Full public URL of the image
 * @returns {Promise<{success: boolean, error: null} | {success: false, error: Error}>}
 */
export const deleteFeaturedWork = async (imageUrl) => {
  try {
    const urlParts = imageUrl.split('/featured-works/');
    if (urlParts.length < 2) throw new Error('Invalid image URL');
    
    const filePath = urlParts[1];

    const { error } = await supabase.storage
      .from('featured-works')
      .remove([filePath]);

    if (error) throw error;

    return { success: true, error: null };
  } catch (error) {
    console.error('Error deleting featured work:', error);
    return { success: false, error };
  }
};

/**
 * Delete avatar image from Supabase Storage
 * @param {string} userId - User's ID
 * @returns {Promise<{success: boolean, error: null} | {success: false, error: Error}>}
 */
export const deleteAvatar = async (userId) => {
  try {
    const { data: files, error: listError } = await supabase.storage
      .from('avatars')
      .list(userId);

    if (listError) throw listError;

    if (files && files.length > 0) {
      const filePaths = files.map(file => `${userId}/${file.name}`);
      const { error } = await supabase.storage
        .from('avatars')
        .remove(filePaths);

      if (error) throw error;
    }

    return { success: true, error: null };
  } catch (error) {
    console.error('Error deleting avatar:', error);
    return { success: false, error };
  }
};

/**
 * Delete banner image from Supabase Storage
 * @param {string} userId - User's ID
 * @returns {Promise<{success: boolean, error: null} | {success: false, error: Error}>}
 */
export const deleteBanner = async (userId) => {
  try {
    const { data: files, error: listError } = await supabase.storage
      .from('banners')
      .list(userId);

    if (listError) throw listError;

    if (files && files.length > 0) {
      const filePaths = files.map(file => `${userId}/${file.name}`);
      const { error } = await supabase.storage
        .from('banners')
        .remove(filePaths);

      if (error) throw error;
    }

    return { success: true, error: null };
  } catch (error) {
    console.error('Error deleting banner:', error);
    return { success: false, error };
  }
};

/**
 * Get content type from file extension
 * @param {string} extension - File extension (jpg, png, etc.)
 * @returns {string} - MIME type
 */
const getContentType = (extension) => {
  const types = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    webp: 'image/webp',
  };
  return types[extension.toLowerCase()] || 'image/jpeg';
};

/**
 * Get public URL for an image in storage
 * @param {string} bucket - Bucket name (avatars, banners, featured-works)
 * @param {string} path - File path in bucket
 * @returns {string} - Public URL
 */
export const getPublicUrl = (bucket, path) => {
  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(path);
  
  return publicUrl;
};

/**
 * Check if file exists in storage
 * @param {string} bucket - Bucket name
 * @param {string} path - File path
 * @returns {Promise<boolean>}
 */
export const fileExists = async (bucket, path) => {
  try {
    const pathParts = path.split('/');
    const folder = pathParts[0];
    const fileName = pathParts.pop();
    
    const { data, error } = await supabase.storage
      .from(bucket)
      .list(folder, {
        search: fileName,
      });

    return !error && data && data.length > 0;
  } catch (error) {
    return false;
  }
};