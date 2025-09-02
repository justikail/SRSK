import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();

  const { data: jnssatkerData, error } = await supabase.from("t_jnssat").select("*");

  if (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data jenis satker",
        error: error.message,
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      success: true,
      message: "Berhasil mengambil data jenis satker",
      totalData: jnssatkerData.length,
      data: jnssatkerData,
    },
    { status: 200 }
  );
}
