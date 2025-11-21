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
