import { supabase } from "../lib/supabase";

// Get reviews for a specific user (as the provider/rated person)
export const getUserReviews = async (userId) => {
  try {
    const { data, error } = await supabase
      .from("transaction_ratings")
      .select(`
        *,
        rater:profiles!transaction_ratings_rater_id_fkey(
          id, full_name, avatar_url
        ),
        transactions(
          id, title, description
        )
      `)
      .eq("rated_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error("Error fetching user reviews:", error);
    return { data: null, error };
  }
};

// Get a user's profile with their reviews
export const getUserProfileWithReviews = async (userId) => {
  try {
    // Get profile
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId);

    if (profileError && profileError.code !== 'PGRST116') {
      throw profileError;
    }

    // Get skills
    const { data: skills, error: skillsError } = await supabase
      .from("user_skills")
      .select(`
        id,
        proficiency_level,
        skills(id, name, category)
      `)
      .eq("user_id", userId);

    if (skillsError) {
      console.error('Error fetching skills:', skillsError);
    }

    // Get featured works
    const { data: works, error: worksError } = await supabase
      .from("featured_works")
      .select("*")
      .eq("user_id", userId)
      .order("display_order", { ascending: true });

    if (worksError) {
      console.error('Error fetching featured works:', worksError);
    }

    // Get reviews
    const { data: reviews, error: reviewsError } = await supabase
      .from("transaction_ratings")
      .select(`
        *,
        rater:profiles!transaction_ratings_rater_id_fkey(
          id, full_name, avatar_url
        ),
        transactions(id, title, description)
      `)
      .eq("rated_id", userId)
      .order("created_at", { ascending: false });

    if (reviewsError) {
      console.error('Error fetching reviews:', reviewsError);
    }

    return {
      data: {
        profile: profile?.[0] || null,
        skills: skills || [],
        featuredWorks: works || [],
        reviews: reviews || [],
      },
      error: null,
    };
  } catch (error) {
    console.error("Error fetching user profile with reviews:", error);
    return { data: null, error };
  }
};

// Get review stats for a user
export const getReviewStats = async (userId) => {
  try {
    const { data, error } = await supabase
      .from("transaction_ratings")
      .select("rating")
      .eq("rated_id", userId);

    if (error) throw error;

    const total = data.length;
    const avg = total > 0 
      ? data.reduce((sum, r) => sum + r.rating, 0) / total 
      : 0;
    
    // Rating distribution
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    data.forEach(r => distribution[r.rating]++);

    return {
      data: {
        totalReviews: total,
        averageRating: avg,
        distribution,
      },
      error: null,
    };
  } catch (error) {
    console.error("Error fetching review stats:", error);
    return { data: null, error };
  }
};