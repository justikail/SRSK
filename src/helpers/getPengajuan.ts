import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/utils/authUtils";

export const getPengajuan = async () => {
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  if (!user.role) {
    return null;
  }

  const ALLOWED_ROLES = {
    KL: "KL",
    ABID: "ABID",
  };

  let query = supabase.from("t_pengajuan").select("*");

  switch (user.role) {
    case ALLOWED_ROLES.KL:
      if (!user.username) {
        return null;
      }
      query = query.eq("pengusul", user.username);
      break;

    case ALLOWED_ROLES.ABID:
      if (!user.kddept) {
        return null;
      }
      query = query.eq("kddept", user.kddept);
      break;

    default:
      return null;
  }

  const { data, error } = await query;

  if (error) {
    console.error("Database error:", error);
    return null;
  }

  return data || [];
};
