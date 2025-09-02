import { createClient } from "@/lib/supabase/server";

export const generateKdSatker = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const getUniqueKdSatker = async (): Promise<string> => {
  const supabase = await createClient();
  while (true) {
    const newKode = generateKdSatker();

    const { data: existingSatker, error } = await supabase.from("t_satker").select("kdsatker").eq("kdsatker", newKode).maybeSingle();

    if (error) {
      throw error;
    }

    if (!existingSatker) {
      return newKode;
    }
  }
};
