import { supabase } from "../lib/supabase";

export const createNotification = async (
  userId,
  title,
  message,
  type,
  link
) => {
  const { data, error } = await supabase.from("notifications").insert([
    {
      user_id: userId,
      title,
      message,
      type,
      link,
    },
  ]);
  return { data, error };
};