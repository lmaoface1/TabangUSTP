import { supabase } from "../lib/supabase";

// Get user profile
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
      .eq("id", targetUserId)
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error("Error fetching profile:", error);
    return { data: null, error };
  }
};

// Update user profile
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
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error("Error updating profile:", error);
    return { data: null, error };
  }
};

// ============ CREDIT FUNCTIONS ============

// Get user credits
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
      .eq("id", targetUserId)
      .single();

    if (error) throw error;
    return { data: data?.time_credits || 0, error: null };
  } catch (error) {
    console.error("Error fetching credits:", error);
    return { data: 0, error };
  }
};

// Update user credits
export const updateUserCredits = async (userId, newCredits) => {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .update({ time_credits: newCredits, updated_at: new Date() })
      .eq("id", userId)
      .select("time_credits")
      .single();

    if (error) throw error;
    return { data: data?.time_credits, error: null };
  } catch (error) {
    console.error("Error updating credits:", error);
    return { data: null, error };
  }
};

// Add credits to user
export const addCredits = async (userId, amount) => {
  try {
    // Get current credits
    const { data: profile, error: fetchError } = await supabase
      .from("profiles")
      .select("time_credits")
      .eq("id", userId)
      .single();

    if (fetchError) throw fetchError;

    const newCredits = (profile.time_credits || 0) + amount;

    const { data, error } = await supabase
      .from("profiles")
      .update({ time_credits: newCredits, updated_at: new Date() })
      .eq("id", userId)
      .select("time_credits")
      .single();

    if (error) throw error;
    return { data: data?.time_credits, error: null };
  } catch (error) {
    console.error("Error adding credits:", error);
    return { data: null, error };
  }
};

// Subtract credits from user
export const subtractCredits = async (userId, amount) => {
  try {
    // Get current credits
    const { data: profile, error: fetchError } = await supabase
      .from("profiles")
      .select("time_credits")
      .eq("id", userId)
      .single();

    if (fetchError) throw fetchError;

    const currentCredits = profile.time_credits || 0;
    if (currentCredits < amount) {
      throw new Error("Insufficient credits");
    }

    const newCredits = currentCredits - amount;

    const { data, error } = await supabase
      .from("profiles")
      .update({ time_credits: newCredits, updated_at: new Date() })
      .eq("id", userId)
      .select("time_credits")
      .single();

    if (error) throw error;
    return { data: data?.time_credits, error: null };
  } catch (error) {
    console.error("Error subtracting credits:", error);
    return { data: null, error };
  }
};

// Transfer credits from one user to another
export const transferCredits = async (fromUserId, toUserId, amount) => {
  try {
    // Subtract from sender
    const subtractResult = await subtractCredits(fromUserId, amount);
    if (subtractResult.error) throw subtractResult.error;

    // Add to receiver
    const addResult = await addCredits(toUserId, amount);
    if (addResult.error) {
      // Rollback: add back to sender
      await addCredits(fromUserId, amount);
      throw addResult.error;
    }

    return { success: true, error: null };
  } catch (error) {
    console.error("Error transferring credits:", error);
    return { success: false, error };
  }
};

// ============ SKILLS FUNCTIONS ============

// Get all available skills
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

// Get user skills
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

// Add skill to user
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
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error("Error adding skill:", error);
    return { data: null, error };
  }
};
// TEST FUNCTION - Add this temporarily
export const testCreditUpdate = async (userId, newCredits) => {
  try {
    console.log(`🧪 TEST: Updating user ${userId} to ${newCredits} credits`);
    
    const { data, error } = await supabase
      .from('profiles')
      .update({ time_credits: newCredits, updated_at: new Date() })
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      console.error('❌ TEST FAILED:', error);
      throw error;
    }

    console.log('✅ TEST SUCCESS:', data);
    return { data, error: null };
  } catch (error) {
    console.error('❌ TEST ERROR:', error);
    return { data: null, error };
  }
};

// Remove skill from user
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