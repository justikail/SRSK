import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const kdpngajuan = searchParams?.get("kdpngajuan");

  if (!kdpngajuan) {
    return NextResponse.json(
      {
        success: false,
        message: "Apa yang kamu lakukan?",
      },
      { status: 200 }
    );
  }
  const supabase = await createClient();
  const { data: catatan, error } = await supabase.from("t_catatan").select("*").order("created_at", { ascending: false }).eq("kdpngajuan", kdpngajuan);

  if (error || !catatan) {
    return NextResponse.json(
      {
        success: false,
        message: "Pengajuan tidak ditemukan",
      },
      { status: 404 }
    );
  }

  if (request.method !== "GET") {
    return NextResponse.json(
      {
        success: false,
        message: "Method not allowed",
      },
      { status: 405 }
    );
  }

  return NextResponse.json({
    success: true,
    message: "Berhasil mendapatkan catatan satker",
    totalData: catatan.length,
    data: catatan,
  });
}
