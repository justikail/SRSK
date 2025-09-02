import { createClient } from "@/lib/supabase/server";

export const getSatker = async () => {
  const supabase = await createClient();

  const { data, error } = await supabase.from("t_satker").select("*");
  if (error) {
    throw new Error(error?.message || "Terjadi kesalahan");
  }

  return data;
};
