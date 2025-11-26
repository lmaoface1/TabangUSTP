import { supabase } from '../lib/supabase';

// Set user as online
export const setUserOnline = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'No user logged in' };

    const { error } = await supabase
      .from('user_presence')
      .upsert({
        user_id: user.id,
        is_online: true,
        last_seen: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      });

    if (error) throw error;
    return { error: null };
  } catch (error) {
    console.error('Error setting user online:', error);
    return { error };
  }
};

// Set user as offline
export const setUserOffline = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'No user logged in' };

    const { error } = await supabase
      .from('user_presence')
      .upsert({
        user_id: user.id,
        is_online: false,
        last_seen: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      });

    if (error) throw error;
    return { error: null };
  } catch (error) {
    console.error('Error setting user offline:', error);
    return { error };
  }
};

// Update user's last seen timestamp
export const updateLastSeen = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'No user logged in' };

    const { error } = await supabase
      .from('user_presence')
      .upsert({
        user_id: user.id,
        is_online: true,
        last_seen: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      });

    if (error) throw error;
    return { error: null };
  } catch (error) {
    console.error('Error updating last seen:', error);
    return { error };
  }
};

// Get user's online status
export const getUserPresence = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('user_presence')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    
    // If no presence record, user is offline
    if (!data) {
      return { 
        data: { 
          is_online: false, 
          last_seen: null 
        }, 
        error: null 
      };
    }

    return { data, error: null };
  } catch (error) {
    console.error('Error getting user presence:', error);
    return { data: null, error };
  }
};

// Subscribe to presence changes for a specific user
export const subscribeToPresence = (userId, callback) => {
  const channel = supabase
    .channel(`presence:${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'user_presence',
        filter: `user_id=eq.${userId}`
      },
      (payload) => {
        callback(payload.new);
      }
    )
    .subscribe();

  return channel;
};

// Unsubscribe from presence updates
export const unsubscribeFromPresence = (channel) => {
  if (channel) {
    supabase.removeChannel(channel);
  }
};

// Format last seen time
export const formatLastSeen = (lastSeenDate) => {
  if (!lastSeenDate) return 'Offline';

  const now = new Date();
  const lastSeen = new Date(lastSeenDate);
  const diffMs = now - lastSeen;
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return 'Active now';
  if (diffMins < 60) return `Active ${diffMins}m ago`;
  
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `Active ${diffHours}h ago`;
  
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Active yesterday';
  if (diffDays < 7) return `Active ${diffDays}d ago`;
  
  return 'Offline';
};