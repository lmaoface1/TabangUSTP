import { supabase } from '../lib/supabase';

// ============ AUTHENTICATION ============

// Check if current user is admin
export const isAdmin = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { data, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (error) return false;
    return data.role === 'admin';
  } catch (error) {
    console.error('Error checking admin status:', error);
    return false;
  }
};

// ============ DASHBOARD STATS ============

// Get dashboard overview stats
export const getDashboardStats = async () => {
  try {
    const [users, transactions, requests, offers, reports] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('transactions').select('id', { count: 'exact', head: true }),
      supabase.from('requests').select('id', { count: 'exact', head: true }),
      supabase.from('offers').select('id', { count: 'exact', head: true }),
      supabase.from('reports').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    ]);

    // Get total credits in circulation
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
        pendingReports: reports.count || 0,
        totalCredits,
      },
      error: null,
    };
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return { data: null, error };
  }
};

// Get recent activity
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

// ============ USER MANAGEMENT ============

// Get all users with pagination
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

// Get user details with transaction history
export const getUserDetails = async (userId) => {
  try {
    const [profile, transactions, requests, offers] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).single(),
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
        profile: profile.data,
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

// Ban user
export const banUser = async (userId, reason) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    // Log admin action
    await supabase.from('admin_actions').insert([{
      admin_id: user.id,
      action_type: 'ban_user',
      target_type: 'user',
      target_id: userId,
      reason,
    }]);

    // Update user role to banned
    const { data, error } = await supabase
      .from('profiles')
      .update({ role: 'banned' })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error banning user:', error);
    return { data: null, error };
  }
};

// Unban user
export const unbanUser = async (userId) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    await supabase.from('admin_actions').insert([{
      admin_id: user.id,
      action_type: 'unban_user',
      target_type: 'user',
      target_id: userId,
    }]);

    const { data, error } = await supabase
      .from('profiles')
      .update({ role: 'user' })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error unbanning user:', error);
    return { data: null, error };
  }
};

// Adjust user credits
export const adjustUserCredits = async (userId, newAmount, reason) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    // Log action
    await supabase.from('admin_actions').insert([{
      admin_id: user.id,
      action_type: 'adjust_credits',
      target_type: 'user',
      target_id: userId,
      details: { new_amount: newAmount },
      reason,
    }]);

    // Update credits
    const { data, error } = await supabase
      .from('profiles')
      .update({ time_credits: newAmount })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error adjusting credits:', error);
    return { data: null, error };
  }
};

// Delete user account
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

    // Note: This only marks as deleted, actual deletion should be done carefully
    const { data, error } = await supabase
      .from('profiles')
      .update({ role: 'deleted' })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error deleting user:', error);
    return { data: null, error };
  }
};

// ============ REPORTS MANAGEMENT ============

// Get all reports
export const getReports = async (status = null) => {
  try {
    let query = supabase
      .from('reports')
      .select(`
        *,
        reporter:reporter_id(id, full_name, email, avatar_url),
        reported_user:reported_user_id(id, full_name, email, avatar_url)
      `)
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query;
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching reports:', error);
    return { data: null, error };
  }
};

// Resolve report
export const resolveReport = async (reportId, action) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from('reports')
      .update({
        status: 'resolved',
        reviewed_by: user.id,
        reviewed_at: new Date(),
      })
      .eq('id', reportId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error resolving report:', error);
    return { data: null, error };
  }
};

// Dismiss report
export const dismissReport = async (reportId) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from('reports')
      .update({
        status: 'dismissed',
        reviewed_by: user.id,
        reviewed_at: new Date(),
      })
      .eq('id', reportId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error dismissing report:', error);
    return { data: null, error };
  }
};

// ============ CONTENT MODERATION ============

// Delete post (request or offer)
export const deletePost = async (type, postId, reason) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    // Log action
    await supabase.from('admin_actions').insert([{
      admin_id: user.id,
      action_type: 'delete_post',
      target_type: type,
      target_id: postId.toString(),
      reason,
    }]);

    // Delete post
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

// Get all requests/offers for moderation
export const getContentForModeration = async (type = 'requests') => {
  try {
    const { data, error } = await supabase
      .from(type)
      .select(`
        *,
        profiles:user_id(id, full_name, email)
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

// ============ ADMIN ACTIONS LOG ============

// Get admin actions log
export const getAdminActions = async (limit = 50) => {
  try {
    const { data, error } = await supabase
      .from('admin_actions')
      .select(`
        *,
        admin:admin_id(id, full_name, email)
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

// ============ SYSTEM SETTINGS ============

// Get system settings
export const getSystemSettings = async () => {
  try {
    const { data, error } = await supabase
      .from('system_settings')
      .select('*');

    if (error) throw error;
    
    // Convert array to object for easier access
    const settings = {};
    data?.forEach(setting => {
      settings[setting.key] = setting.value;
    });

    return { data: settings, error: null };
  } catch (error) {
    console.error('Error fetching settings:', error);
    return { data: null, error };
  }
};

// Update system setting
export const updateSystemSetting = async (key, value) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from('system_settings')
      .update({
        value,
        updated_by: user.id,
        updated_at: new Date(),
      })
      .eq('key', key)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error updating setting:', error);
    return { data: null, error };
  }
};

// ============ ANALYTICS ============

// Get user growth data (last 30 days)
export const getUserGrowthData = async () => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('created_at')
      .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
      .order('created_at', { ascending: true });

    if (error) throw error;

    // Group by date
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

// Get transaction volume data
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

// Get top users by transactions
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

    // Count transactions per user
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

    // Sort and limit
    const topUsers = Object.values(userCounts)
      .sort((a, b) => b.transactionCount - a.transactionCount)
      .slice(0, limit);

    return { data: topUsers, error: null };
  } catch (error) {
    console.error('Error fetching top users:', error);
    return { data: null, error };
  }
};