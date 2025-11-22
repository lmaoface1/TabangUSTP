import { supabase } from '../lib/supabase';

// Get or create conversation
export const getOrCreateConversation = async (otherUserId, transactionId = null) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    // Check if conversation exists
    const { data: existing, error: findError } = await supabase
      .from('conversations')
      .select('*')
      .or(`and(participant_1.eq.${user.id},participant_2.eq.${otherUserId}),and(participant_1.eq.${otherUserId},participant_2.eq.${user.id})`)
      .single();

    if (existing) {
      return { data: existing, error: null };
    }

    // Create new conversation
    const { data, error } = await supabase
      .from('conversations')
      .insert([{
        participant_1: user.id,
        participant_2: otherUserId,
        transaction_id: transactionId,
      }])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error getting/creating conversation:', error);
    return { data: null, error };
  }
};

// Get user's conversations
export const getConversations = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    const { data, error } = await supabase
      .from('conversations')
      .select(`
        *,
        participant_1_profile:participant_1 (
          id,
          full_name,
          avatar_url
        ),
        participant_2_profile:participant_2 (
          id,
          full_name,
          avatar_url
        ),
        messages (
          id,
          content,
          sender_id,
          is_read,
          created_at
        )
      `)
      .or(`participant_1.eq.${user.id},participant_2.eq.${user.id}`)
      .order('last_message_at', { ascending: false });

    if (error) throw error;

    // Transform data to include other user info
    const transformedData = data.map(conv => {
      const otherUser = conv.participant_1 === user.id 
        ? conv.participant_2_profile 
        : conv.participant_1_profile;
      
      const lastMessage = conv.messages && conv.messages.length > 0 
        ? conv.messages[conv.messages.length - 1] 
        : null;

      const unreadCount = conv.messages 
        ? conv.messages.filter(m => !m.is_read && m.sender_id !== user.id).length 
        : 0;

      return {
        ...conv,
        otherUser,
        lastMessage,
        unreadCount,
      };
    });

    return { data: transformedData, error: null };
  } catch (error) {
    console.error('Error fetching conversations:', error);
    return { data: null, error };
  }
};

// Get messages for a conversation
export const getMessages = async (conversationId) => {
  try {
    const { data, error } = await supabase
      .from('messages')
      .select(`
        *,
        sender:sender_id (
          id,
          full_name,
          avatar_url
        )
      `)
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching messages:', error);
    return { data: null, error };
  }
};

// Send a message
export const sendMessage = async (conversationId, content) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    // Insert message
    const { data: message, error: messageError } = await supabase
      .from('messages')
      .insert([{
        conversation_id: conversationId,
        sender_id: user.id,
        content,
      }])
      .select()
      .single();

    if (messageError) throw messageError;

    // Update conversation last_message_at
    await supabase
      .from('conversations')
      .update({ last_message_at: new Date() })
      .eq('id', conversationId);

    return { data: message, error: null };
  } catch (error) {
    console.error('Error sending message:', error);
    return { data: null, error };
  }
};

// Mark messages as read
export const markMessagesAsRead = async (conversationId) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    const { error } = await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('conversation_id', conversationId)
      .neq('sender_id', user.id)
      .eq('is_read', false);

    if (error) throw error;
    return { error: null };
  } catch (error) {
    console.error('Error marking messages as read:', error);
    return { error };
  }
};

// Subscribe to new messages (real-time)
export const subscribeToMessages = (conversationId, callback) => {
  const subscription = supabase
    .channel(`messages:${conversationId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`,
      },
      (payload) => {
        callback(payload.new);
      }
    )
    .subscribe();

  return subscription;
};

// Unsubscribe from messages
export const unsubscribeFromMessages = (subscription) => {
  if (subscription) {
    supabase.removeChannel(subscription);
  }
};