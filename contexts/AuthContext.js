import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSigningUp, setIsSigningUp] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("Auth state change:", event, session?.user?.id);
      
      // PREVENT auto-sign-in after signup
      if (event === 'SIGNED_IN' && isSigningUp) {
        console.log("Preventing auto-sign-in after signup");
        // Immediately sign out the user after signup
        await supabase.auth.signOut();
        setIsSigningUp(false);
        return;
      }
      
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [isSigningUp]);

  const signUp = async (email, password, userData = {}) => {
    try {
      setIsSigningUp(true);
      
      // Create auth user WITHOUT auto-sign-in
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: userData,
        },
      });

      if (authError) throw authError;

      // If user is created successfully, update their profile
      if (authData?.user) {
        // Use a small delay to ensure the profile exists (created by trigger)
        await new Promise((resolve) => setTimeout(resolve, 2000));

        const { error: profileError } = await supabase
          .from("profiles")
          .update({
            first_name: userData.first_name,
            last_name: userData.last_name,
            school_id: userData.school_id,
            updated_at: new Date().toISOString(),
          })
          .eq("id", authData.user.id);

        if (profileError) {
          console.error("Profile update error:", profileError);
        }
      }

      // Ensure user is signed out after signup
      await supabase.auth.signOut();
      setIsSigningUp(false);
      
      return { data: authData, error: null };
    } catch (error) {
      console.error("Sign up error:", error);
      setIsSigningUp(false);
      return { data: null, error };
    }
  };

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  };

  return (
    <AuthContext.Provider
      value={{ user, session, loading, signUp, signIn, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};