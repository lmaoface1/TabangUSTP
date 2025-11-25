import { supabase } from '../lib/supabase';
import { Alert } from 'react-native';

/**
 * Check if current user is banned
 * @returns {Promise<boolean>} true if banned, false if not
 */
export const checkIfBanned = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) return false;

    const { data, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (error) {
      console.error('Error checking ban status:', error);
      return false;
    }

    return data?.role === 'banned';
  } catch (error) {
    console.error('Error in checkIfBanned:', error);
    return false;
  }
};

/**
 * Handle banned user - show alert and sign out
 * @param {Function} router - Expo router instance (optional)
 */
export const handleBannedUser = async (router = null) => {
  try {
    await supabase.auth.signOut();
    
    Alert.alert(
      "Account Banned",
      "Your account has been banned. Please contact support at support@ustp.edu.ph",
      [
        {
          text: "OK",
          onPress: () => {
            if (router) {
              setTimeout(() => {
                router.replace('/(auth)/login');
              }, 100);
            }
          }
        }
      ]
    );
    
    return true;
  } catch (error) {
    console.error('Error signing out banned user:', error);
    return false;
  }
};

/**
 * Check ban status and handle appropriately
 * Use this in app initialization
 * @param {Function} router - Expo router instance
 * @returns {Promise<boolean>} true if user is banned and was handled
 */
export const checkAndHandleBan = async (router) => {
  const isBanned = await checkIfBanned();
  
  if (isBanned) {
    await handleBannedUser(router);
    return true;
  }
  
  return false;
};