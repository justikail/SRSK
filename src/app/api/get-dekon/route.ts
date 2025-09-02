import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();

  const { data: dekonData, error } = await supabase.from("t_dekon").select("*");

  if (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data dekon",
        error: error.message,
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      success: true,
      message: "Berhasil mengambil data dekon",
      totalData: dekonData.length,
      data: dekonData,
    },
    { status: 200 }
  );
}
