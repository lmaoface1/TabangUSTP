import { supabase } from '../lib/supabase';
import { notifyNewMessage } from './notificationService';

export const getOrCreateConversation = async (otherUserId, transactionId = null) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    const { data: existing, error: findError } = await supabase
      .from('conversations')
      .select('*')
      .or(`and(participant_1.eq.${user.id},participant_2.eq.${otherUserId}),and(participant_1.eq.${otherUserId},participant_2.eq.${user.id})`);

    if (findError && findError.code !== 'PGRST116') {
      throw findError;
    }

    if (existing && existing.length > 0) {
      return { data: existing[0], error: null };
    }

    const { data, error } = await supabase
      .from('conversations')
      .insert([{
        participant_1: user.id,
        participant_2: otherUserId,
        transaction_id: transactionId,
        last_message_at: new Date().toISOString(),
      }])
      .select();

    if (error) throw error;
    return { data: data?.[0], error: null };
  } catch (error) {
    console.error('Error getting/creating conversation:', error);
    return { data: null, error };
  }
};

export const getConversations = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    const { data, error } = await supabase
      .from('conversations')
      .select(`
        *,
        participant_1_profile:profiles!conversations_participant_1_fkey (
          id,
          full_name,
          avatar_url
        ),
        participant_2_profile:profiles!conversations_participant_2_fkey (
          id,
          full_name,
          avatar_url
        ),
        messages (
          id,
          content,
          sender_id,
          is_read,
          created_at,
          attachment_url,
          attachment_name,
          attachment_type
        )
      `)
      .or(`participant_1.eq.${user.id},participant_2.eq.${user.id}`)
      .order('last_message_at', { ascending: false });

    if (error) throw error;

    const transformedData = data.map(conv => {
      const otherUser = conv.participant_1 === user.id 
        ? conv.participant_2_profile 
        : conv.participant_1_profile;
      
      const sortedMessages = conv.messages ? 
        [...conv.messages].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)) 
        : [];
      
      const lastMessage = sortedMessages[0] || null;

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

    transformedData.sort((a, b) => {
      const timeA = a.lastMessage?.created_at || a.last_message_at || a.created_at;
      const timeB = b.lastMessage?.created_at || b.last_message_at || b.created_at;
      return new Date(timeB) - new Date(timeA);
    });

    return { data: transformedData, error: null };
  } catch (error) {
    console.error('Error fetching conversations:', error);
    return { data: null, error };
  }
};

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

export const sendMessage = async (
  conversationId, 
  content, 
  recipientId = null, 
  senderName = null,
  attachmentUrl = null,
  attachmentName = null,
  attachmentType = null,
  attachmentSize = null
) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user logged in');

    const { data: message, error: messageError } = await supabase
      .from('messages')
      .insert([{
        conversation_id: conversationId,
        sender_id: user.id,
        content: content || '',
        attachment_url: attachmentUrl,
        attachment_name: attachmentName,
        attachment_type: attachmentType,
        attachment_size: attachmentSize,
      }])
      .select();

    if (messageError) throw messageError;

    const previewText = attachmentUrl 
      ? (content || `📎 Photo`)
      : (content || '');

    await supabase
      .from('conversations')
      .update({ 
        last_message_at: new Date().toISOString(),
        last_message_preview: previewText.substring(0, 100)
      })
      .eq('id', conversationId);

    if (recipientId && senderName) {
      await notifyNewMessage(recipientId, senderName, previewText);
    } else {
      const { data: convData } = await supabase
        .from('conversations')
        .select('participant_1, participant_2')
        .eq('id', conversationId);

      if (convData && convData.length > 0) {
        const conv = convData[0];
        const recipient = conv.participant_1 === user.id ? conv.participant_2 : conv.participant_1;
        const { data: profileData } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', user.id);
        
        await notifyNewMessage(recipient, profileData?.[0]?.full_name || 'Someone', previewText);
      }
    }

    return { data: message?.[0], error: null };
  } catch (error) {
    console.error('Error sending message:', error);
    return { data: null, error };
  }
};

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

export const subscribeToConversations = (userId, callback) => {
  const subscription = supabase
    .channel(`conversations:${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'conversations',
        filter: `or(participant_1.eq.${userId},participant_2.eq.${userId})`
      },
      () => {
        callback();
      }
    )
    .subscribe();

  return subscription;
};

export const unsubscribeFromMessages = (subscription) => {
  if (subscription) {
    supabase.removeChannel(subscription);
  }
};