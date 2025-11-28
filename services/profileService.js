import { supabase } from "../lib/supabase";

export const getUserProfile = async (userId = null) => {
  try {
    let targetUserId = userId;

    if (!targetUserId) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("No user logged in");
      targetUserId = user.id;
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", targetUserId);

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    const profile = Array.isArray(data) ? data[0] : data;
    return { data: profile || null, error: null };
  } catch (error) {
    console.error("Error fetching profile:", error);
    return { data: null, error };
  }
};

export const updateUserProfile = async (updates) => {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("No user logged in");

    const { data, error } = await supabase
      .from("profiles")
      .update({ ...updates, updated_at: new Date() })
      .eq("id", user.id)
      .select();

    if (error) throw error;
    return { data: data?.[0], error: null };
  } catch (error) {
    console.error("Error updating profile:", error);
    return { data: null, error };
  }
};

export const getUserCredits = async (userId = null) => {
  try {
    let targetUserId = userId;

    if (!targetUserId) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("No user logged in");
      targetUserId = user.id;
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("time_credits")
      .eq("id", targetUserId);

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    const credits = Array.isArray(data) ? data[0] : data;
    return { data: credits?.time_credits || 0, error: null };
  } catch (error) {
    console.error("Error fetching credits:", error);
    return { data: 0, error };
  }
};

export const updateUserCredits = async (userId, newCredits) => {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .update({ time_credits: newCredits, updated_at: new Date() })
      .eq("id", userId)
      .select("time_credits");

    if (error) throw error;
    return { data: data?.[0]?.time_credits, error: null };
  } catch (error) {
    console.error("Error updating credits:", error);
    return { data: null, error };
  }
};

export const addCredits = async (userId, amount) => {
  try {
    // Get current credits
    const { data: profile, error: fetchError } = await supabase
      .from("profiles")
      .select("time_credits")
      .eq("id", userId)
      
    if (fetchError && fetchError.code !== 'PGRST116') {
      throw fetchError;
    }

    const currentProfile = Array.isArray(profile) ? profile[0] : profile;
    const newCredits = (currentProfile?.time_credits || 0) + amount;

    const { data, error } = await supabase
      .from("profiles")
      .update({ time_credits: newCredits, updated_at: new Date() })
      .eq("id", userId)
      .select("time_credits");

    if (error) throw error;
    return { data: data?.[0]?.time_credits, error: null };
  } catch (error) {
    console.error("Error adding credits:", error);
    return { data: null, error };
  }
};

export const subtractCredits = async (userId, amount) => {
  try {
    // Get current credits
    const { data: profile, error: fetchError } = await supabase
      .from("profiles")
      .select("time_credits")
      .eq("id", userId)
      
    if (fetchError && fetchError.code !== 'PGRST116') {
      throw fetchError;
    }

    const currentProfile = Array.isArray(profile) ? profile[0] : profile;
    const currentCredits = currentProfile?.time_credits || 0;
    if (currentCredits < amount) {
      throw new Error("Insufficient credits");
    }

    const newCredits = currentCredits - amount;

    const { data, error } = await supabase
      .from("profiles")
      .update({ time_credits: newCredits, updated_at: new Date() })
      .eq("id", userId)
      .select("time_credits");

    if (error) throw error;
    return { data: data?.[0]?.time_credits, error: null };
  } catch (error) {
    console.error("Error subtracting credits:", error);
    return { data: null, error };
  }
};

export const transferCredits = async (fromUserId, toUserId, amount) => {
  try {
    const subtractResult = await subtractCredits(fromUserId, amount);
    if (subtractResult.error) throw subtractResult.error;

    const addResult = await addCredits(toUserId, amount);
    if (addResult.error) {
      await addCredits(fromUserId, amount);
      throw addResult.error;
    }

    return { success: true, error: null };
  } catch (error) {
    console.error("Error transferring credits:", error);
    return { success: false, error };
  }
};
export const getAllSkills = async () => {
  try {
    const { data, error } = await supabase
      .from("skills")
      .select("*")
      .order("name");

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error("Error fetching skills:", error);
    return { data: null, error };
  }
};

export const getUserSkills = async (userId = null) => {
  try {
    let targetUserId = userId;

    if (!targetUserId) {
      const { data } = await supabase.auth.getUser();
      const user = data?.user;
      if (!user) throw new Error("No user is currently logged in.");
      targetUserId = user.id;
    }

    const { data, error } = await supabase
      .from("user_skills")
      .select(
        `
        id,
        proficiency_level,
        skills:skill_id (
          id,
          name,
          category
        )
      `
      )
      .eq("user_id", targetUserId);

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error("Error fetching user skills:", error);
    return { data: null, error };
  }
};

export const addUserSkill = async (skillId, proficiencyLevel = "beginner") => {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("No user logged in");

    const { data, error } = await supabase
      .from("user_skills")
      .insert([
        {
          user_id: user.id,
          skill_id: skillId,
          proficiency_level: proficiencyLevel,
        },
      ])
      .select();

    if (error) throw error;
    return { data: data?.[0], error: null };
  } catch (error) {
    console.error("Error adding skill:", error);
    return { data: null, error };
  }
};
export const testCreditUpdate = async (userId, newCredits) => {
  try {
    console.log(`🧪 TEST: Updating user ${userId} to ${newCredits} credits`);
    
    const { data, error } = await supabase
      .from('profiles')
      .update({ time_credits: newCredits, updated_at: new Date() })
      .eq('id', userId)
      .select()

    if (error) {
      console.error('❌ TEST FAILED:', error);
      throw error;
    }

    console.log('✅ TEST SUCCESS:', data);
    return { data: data?.[0], error: null };
  } catch (error) {
    console.error('❌ TEST ERROR:', error);
    return { data: null, error };
  }
};

export const removeUserSkill = async (userSkillId) => {
  try {
    const { error } = await supabase
      .from("user_skills")
      .delete()
      .eq("id", userSkillId);

    if (error) throw error;
    return { error: null };
  } catch (error) {
    console.error("Error removing skill:", error);
    return { error };
  }
};