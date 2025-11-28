import { supabase } from '../lib/supabase';
export const isAdmin = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { data, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id);

    if (error) {
      console.error('Error checking admin status:', error);
      return false;
    }

    return data?.[0]?.role === 'admin';
  } catch (error) {
    console.error('Error checking admin status:', error);
    return false;
  }
};

export const getDashboardStats = async () => {
  try {
    const [users, transactions, requests, offers] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('transactions').select('id', { count: 'exact', head: true }),
      supabase.from('requests').select('id', { count: 'exact', head: true }),
      supabase.from('offers').select('id', { count: 'exact', head: true }),
    ]);

    const { data: creditData } = await supabase
      .from('profiles')
      .select('time_credits');
    
    const totalCredits = creditData?.reduce((sum, user) => sum + (user.time_credits || 0), 0) || 0;

    return {
      data: {
        totalUsers: users.count || 0,
        totalTransactions: transactions.count || 0,
        totalRequests: requests.count || 0,
        totalOffers: offers.count || 0,
        totalCredits,
      },
      error: null,
    };
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return { data: null, error };
  }
};

export const getRecentActivity = async (limit = 10) => {
  try {
    const { data, error } = await supabase
      .from('transactions')
      .select(`
        id,
        title,
        status,
        credits,
        created_at,
        requester:requester_id(full_name),
        provider:provider_id(full_name)
      `)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching recent activity:', error);
    return { data: null, error };
  }
};

export const getAllUsers = async (page = 1, limit = 20, searchQuery = '') => {
  try {
    const start = (page - 1) * limit;
    const end = start + limit - 1;

    let query = supabase
      .from('profiles')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false });

    if (searchQuery) {
      query = query.or(`full_name.ilike.%${searchQuery}%,email.ilike.%${searchQuery}%,school_id.ilike.%${searchQuery}%`);
    }

    const { data, error, count } = await query.range(start, end);

    if (error) throw error;
    return { data, count, error: null };
  } catch (error) {
    console.error('Error fetching users:', error);
    return { data: null, count: 0, error };
  }
};

export const getUserDetails = async (userId) => {
  try {
    const [profileRes, transactions, requests, offers] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId),
      supabase.from('transactions')
        .select('*')
        .or(`requester_id.eq.${userId},provider_id.eq.${userId}`)
        .order('created_at', { ascending: false })
        .limit(10),
      supabase.from('requests').select('*').eq('user_id', userId),
      supabase.from('offers').select('*').eq('user_id', userId),
    ]);

    return {
      data: {
        profile: profileRes.data?.[0] || null,
        transactions: transactions.data || [],
        requests: requests.data || [],
        offers: offers.data || [],
      },
      error: null,
    };
  } catch (error) {
    console.error('Error fetching user details:', error);
    return { data: null, error };
  }
};

export const banUser = async (userId, reason) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { data, error } = await supabase
      .from('profiles')
      .update({ role: 'banned' })
      .eq('id', userId);

    if (error) {
      console.error('Ban user error:', error);
      throw error;
    }

    await supabase.from('admin_actions').insert([{
      admin_id: user.id,
      action_type: 'ban_user',
      target_type: 'user',
      target_id: userId,
      reason,
    }]);

    const { data: updatedUser } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId);


    return { data: updatedUser?.[0], error: null };
  } catch (error) {
    console.error('Error banning user:', error);
    return { data: null, error };
  }
};

export const unbanUser = async (userId) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { data, error } = await supabase
      .from('profiles')
      .update({ role: 'user' })
      .eq('id', userId);

    if (error) {
      console.error('Unban user error:', error);
      throw error;
    }

    await supabase.from('admin_actions').insert([{
      admin_id: user.id,
      action_type: 'unban_user',
      target_type: 'user',
      target_id: userId,
    }]);

    const { data: updatedUser } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId);

    return { data: updatedUser?.[0], error: null };
  } catch (error) {
    console.error('Error unbanning user:', error);
    return { data: null, error };
  }
};

export const adjustUserCredits = async (userId, newAmount, reason) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { data, error } = await supabase
      .from('profiles')
      .update({ time_credits: newAmount })
      .eq('id', userId);

    if (error) {
      console.error('Adjust credits error:', error);
      throw error;
    }

    await supabase.from('admin_actions').insert([{
      admin_id: user.id,
      action_type: 'adjust_credits',
      target_type: 'user',
      target_id: userId,
      details: { new_amount: newAmount },
      reason,
    }]);

    const { data: updatedUser } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId);

    return { data: updatedUser?.[0], error: null };
  } catch (error) {
    console.error('Error adjusting credits:', error);
    return { data: null, error };
  }
};

export const deleteUserAccount = async (userId, reason) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    await supabase.from('admin_actions').insert([{
      admin_id: user.id,
      action_type: 'delete_user',
      target_type: 'user',
      target_id: userId,
      reason,
    }]);

    const { data, error } = await supabase
      .from('profiles')
      .update({ role: 'deleted' })
      .eq('id', userId);

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error deleting user:', error);
    return { data: null, error };
  }
};

export const deletePost = async (type, postId, reason) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    await supabase.from('admin_actions').insert([{
      admin_id: user.id,
      action_type: 'delete_post',
      target_type: type,
      target_id: postId.toString(),
      reason,
    }]);

    const table = type === 'request' ? 'requests' : 'offers';
    const { error } = await supabase
      .from(table)
      .delete()
      .eq('id', postId);

    if (error) throw error;
    return { error: null };
  } catch (error) {
    console.error('Error deleting post:', error);
    return { error };
  }
};

export const getContentForModeration = async (type = 'requests') => {
  try {
    const { data, error } = await supabase
      .from(type)
      .select(`
        *,
        profiles:user_id(id, full_name, email, avatar_url)
      `)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching content:', error);
    return { data: null, error };
  }
};

export const getAdminActions = async (limit = 50) => {
  try {
    const { data, error } = await supabase
      .from('admin_actions')
      .select(`
        *,
        admin:admin_id(id, full_name, email, avatar_url)
      `)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching admin actions:', error);
    return { data: null, error };
  }
};

export const getUserGrowthData = async () => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('created_at')
      .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
      .order('created_at', { ascending: true });

    if (error) throw error;

    const growthData = {};
    data?.forEach(user => {
      const date = new Date(user.created_at).toLocaleDateString();
      growthData[date] = (growthData[date] || 0) + 1;
    });

    return { data: growthData, error: null };
  } catch (error) {
    console.error('Error fetching growth data:', error);
    return { data: null, error };
  }
};

export const getTransactionVolumeData = async () => {
  try {
    const { data, error } = await supabase
      .from('transactions')
      .select('created_at, credits, status')
      .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
      .order('created_at', { ascending: true });

    if (error) throw error;

    const volumeData = {};
    data?.forEach(tx => {
      const date = new Date(tx.created_at).toLocaleDateString();
      if (!volumeData[date]) {
        volumeData[date] = { count: 0, credits: 0 };
      }
      volumeData[date].count += 1;
      if (tx.status === 'completed') {
        volumeData[date].credits += tx.credits;
      }
    });

    return { data: volumeData, error: null };
  } catch (error) {
    console.error('Error fetching volume data:', error);
    return { data: null, error };
  }
};

export const getTopUsers = async (limit = 10) => {
  try {
    const { data, error } = await supabase
      .from('transactions')
      .select(`
        provider_id,
        profiles:provider_id(id, full_name, email, avatar_url, rating, time_credits)
      `)
      .eq('status', 'completed');

    if (error) throw error;

    const userCounts = {};
    data?.forEach(tx => {
      const userId = tx.provider_id;
      if (!userCounts[userId]) {
        userCounts[userId] = {
          ...tx.profiles,
          transactionCount: 0,
        };
      }
      userCounts[userId].transactionCount += 1;
    });

    const topUsers = Object.values(userCounts)
      .sort((a, b) => b.transactionCount - a.transactionCount)
      .slice(0, limit);

    return { data: topUsers, error: null };
  } catch (error) {
    console.error('Error fetching top users:', error);
    return { data: null, error };
  }
};