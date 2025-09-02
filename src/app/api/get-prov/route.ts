import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();

  const { data: provData, error } = await supabase.from("t_lokasi").select("*");

  if (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data provinsi",
        error: error.message,
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      success: true,
      message: "Berhasil mengambil data provinsi",
      totalData: provData.length,
      data: provData,
    },
    { status: 200 }
  );
}
