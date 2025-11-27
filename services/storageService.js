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
 */
export const uploadAvatar = async (userId, fileUri) => {
  try {
    const base64 = await uriToBase64(fileUri);
    const fileExt = fileUri.split('.').pop()?.toLowerCase() || 'jpg';
    const fileName = `${userId}/avatar.${fileExt}`;
    const contentType = getContentType(fileExt);
    const arrayBuffer = decode(base64);

    try {
      await supabase.storage.from('avatars').remove([fileName]);
    } catch (err) {
      console.log('No existing avatar to delete');
    }

    const { data, error } = await supabase.storage
      .from('avatars')
      .upload(fileName, arrayBuffer, {
        contentType,
        upsert: true,
      });

    if (error) throw error;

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
 * 📎 Upload message attachment (images, documents, etc.)
 * @param {string} userId - User's ID
 * @param {string} fileUri - Local file URI from DocumentPicker/ImagePicker
 * @param {string} fileName - Original file name
 * @param {string} mimeType - File MIME type
 * @returns {Promise<{url: string, fileName: string, fileType: string, fileSize: number, error: null} | {url: null, error: Error}>}
 */
export const uploadMessageAttachment = async (userId, fileUri, fileName, mimeType) => {
  try {
    const base64 = await uriToBase64(fileUri);
    
    // Get file extension and sanitize filename
    const fileExt = fileName.split('.').pop()?.toLowerCase() || 'file';
    const sanitizedName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
    const timestamp = Date.now();
    const storagePath = `${userId}/${timestamp}_${sanitizedName}`;
    
    // Determine content type
    const contentType = mimeType || getContentTypeFromExtension(fileExt);
    
    // Convert base64 to ArrayBuffer
    const arrayBuffer = decode(base64);
    
    // Get file size (approximate from base64)
    const fileSize = arrayBuffer.byteLength;

    // Upload to message_attachments bucket
    const { data, error } = await supabase.storage
      .from('message-attachments')
      .upload(storagePath, arrayBuffer, {
        contentType,
        upsert: false,
      });

    if (error) throw error;

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('message-attachments')
      .getPublicUrl(storagePath);

    return { 
      url: publicUrl, 
      fileName: sanitizedName,
      fileType: contentType,
      fileSize: fileSize,
      error: null 
    };
  } catch (error) {
    console.error('Error uploading message attachment:', error);
    return { url: null, fileName: null, fileType: null, fileSize: null, error };
  }
};

/**
 * Delete message attachment from Supabase Storage
 * @param {string} fileUrl - Full public URL of the file
 * @returns {Promise<{success: boolean, error: null} | {success: false, error: Error}>}
 */
export const deleteMessageAttachment = async (fileUrl) => {
  try {
    const urlParts = fileUrl.split('/message-attachments/');
    if (urlParts.length < 2) throw new Error('Invalid file URL');
    
    const filePath = urlParts[1];

    const { error } = await supabase.storage
      .from('message-attachments')
      .remove([filePath]);

    if (error) throw error;

    return { success: true, error: null };
  } catch (error) {
    console.error('Error deleting message attachment:', error);
    return { success: false, error };
  }
};

/**
 * Delete featured work image from Supabase Storage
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
 * Get content type from file extension (for images)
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
 * Get content type from file extension (comprehensive)
 */
const getContentTypeFromExtension = (extension) => {
  const types = {
    // Images
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    webp: 'image/webp',
    bmp: 'image/bmp',
    svg: 'image/svg+xml',
    
    // Documents
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ppt: 'application/vnd.ms-powerpoint',
    pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    txt: 'text/plain',
    
    // Archives
    zip: 'application/zip',
    rar: 'application/x-rar-compressed',
    '7z': 'application/x-7z-compressed',
    
    // Audio
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
    ogg: 'audio/ogg',
    
    // Video
    mp4: 'video/mp4',
    avi: 'video/x-msvideo',
    mov: 'video/quicktime',
    
    // Other
    json: 'application/json',
    xml: 'application/xml',
  };
  return types[extension.toLowerCase()] || 'application/octet-stream';
};

/**
 * Get public URL for an image in storage
 */
export const getPublicUrl = (bucket, path) => {
  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(path);
  
  return publicUrl;
};

/**
 * Check if file exists in storage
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

/**
 * Format file size to human-readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} - Formatted size (e.g., "1.5 MB")
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Get file icon based on file type
 * @param {string} fileType - MIME type
 * @returns {string} - Emoji icon
 */
export const getFileIcon = (fileType) => {
  if (fileType.startsWith('image/')) return '🖼️';
  if (fileType.startsWith('video/')) return '🎥';
  if (fileType.startsWith('audio/')) return '🎵';
  if (fileType.includes('pdf')) return '📄';
  if (fileType.includes('word') || fileType.includes('document')) return '📝';
  if (fileType.includes('excel') || fileType.includes('sheet')) return '📊';
  if (fileType.includes('powerpoint') || fileType.includes('presentation')) return '📊';
  if (fileType.includes('zip') || fileType.includes('rar') || fileType.includes('7z')) return '📦';
  if (fileType.includes('text')) return '📃';
  return '📎';
};