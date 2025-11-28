import { supabase } from '../lib/supabase';
import { Alert } from 'react-native';

export const checkIfBanned = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return false;

    const { data, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id);

    if (error) {
      console.error('Error checking ban status:', error);
      return false;
    }

    if (!data || data.length === 0) {
      return false;
    }

    return data[0]?.role === 'banned';
  } catch (error) {
    console.error('Error in checkIfBanned:', error);
    return false;
  }
};

export const handleBannedUser = async (router = null) => {
  try {
    await supabase.auth.signOut();

    Alert.alert(
      "Account Banned",
      "Your account has been banned. Please contact support at support@ustp.edu.ph",
      [
        {
          text: "OK",
          onPress: () => router?.replace('/(auth)/login'),
        }
      ]
    );

    return true;
  } catch (error) {
    console.error('Error signing out banned user:', error);
    return false;
  }
};
export const checkAndHandleBan = async (router) => {
  const isBanned = await checkIfBanned();

  if (isBanned) {
    await handleBannedUser(router);
    return true;
  }

  return false;
};