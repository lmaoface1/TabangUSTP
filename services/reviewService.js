import { supabase } from "../lib/supabase";

// Get all reviews for a specific user (as the rated person)
export const getUserReviews = async (userId) => {
  try {
    // Validate userId
    if (!userId || userId === 'undefined' || userId === 'null') {
      console.warn("getUserReviews: Invalid or missing userId");
      return { data: [], error: null };
    }

    const { data, error } = await supabase
      .from("transaction_ratings")
      .select(
        `
        id,
        rating,
        review,
        created_at,
        rater:rater_id (
          id,
          full_name,
          avatar_url
        ),
        transactions:transaction_id (
          id,
          title,
          description
        )
      `
      )
      .eq("rated_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { data: data || [], error: null };
  } catch (error) {
    console.error("Error fetching user reviews:", error);
    return { data: [], error };
  }
};

// Get review for a specific transaction
export const getTransactionReview = async (transactionId) => {
  try {
    if (!transactionId) {
      return { data: null, error: new Error("Transaction ID is required") };
    }

    const { data, error } = await supabase
      .from("transaction_ratings")
      .select("*")
      .eq("transaction_id", transactionId)
      .maybeSingle();

    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error("Error fetching transaction review:", error);
    return { data: null, error };
  }
};

// Create a new review
export const createReview = async (transactionId, ratedId, rating, review) => {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    
    if (!user) throw new Error("No user logged in");

    const { data, error } = await supabase
      .from("transaction_ratings")
      .insert([
        {
          transaction_id: transactionId,
          rater_id: user.id,
          rated_id: ratedId,
          rating: rating,
          review: review,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    // Update provider's overall rating
    await updateProviderRating(ratedId);

    return { data, error: null };
  } catch (error) {
    console.error("Error creating review:", error);
    return { data: null, error };
  }
};

// Update provider's overall rating (internal function)
const updateProviderRating = async (userId) => {
  try {
    // Get all ratings for this user
    const { data: ratings, error } = await supabase
      .from("transaction_ratings")
      .select("rating")
      .eq("rated_id", userId);

    if (error) throw error;

    if (ratings && ratings.length > 0) {
      const totalRating = ratings.reduce((sum, r) => sum + r.rating, 0);
      const avgRating = totalRating / ratings.length;

      // Update profile
      await supabase
        .from("profiles")
        .update({
          rating: avgRating.toFixed(2),
          total_ratings: ratings.length,
        })
        .eq("id", userId);
    }
  } catch (error) {
    console.error("Error updating provider rating:", error);
  }
};

// Get user profile with reviews (for UserProfileOverlay)
export const getUserProfileWithReviews = async (userId) => {
  try {
    if (!userId || userId === 'undefined' || userId === 'null') {
      console.warn("getUserProfileWithReviews: Invalid userId");
      return { data: null, error: new Error("Invalid user ID") };
    }

    // Get profile data
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (profileError) throw profileError;

    // Get user skills
    const { data: skills, error: skillsError } = await supabase
      .from("user_skills")
      .select(`
        id,
        proficiency_level,
        skills:skill_id (
          id,
          name,
          category
        )
      `)
      .eq("user_id", userId);

    // Get featured works
    const { data: works, error: worksError } = await supabase
      .from("featured_works")
      .select("*")
      .eq("user_id", userId)
      .order("display_order");

    // Get reviews
    const { data: reviews, error: reviewsError } = await supabase
      .from("transaction_ratings")
      .select(`
        id,
        rating,
        review,
        created_at,
        rater:rater_id (
          id,
          full_name,
          avatar_url
        ),
        transactions:transaction_id (
          id,
          title,
          description
        )
      `)
      .eq("rated_id", userId)
      .order("created_at", { ascending: false });

    return {
      data: {
        profile,
        skills: skills || [],
        works: works || [],
        reviews: reviews || [],
      },
      error: null,
    };
  } catch (error) {
    console.error("Error fetching user profile with reviews:", error);
    return { data: null, error };
  }
};