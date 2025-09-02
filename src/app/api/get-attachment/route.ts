import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const kdPengajuan = searchParams?.get("id");

  if (!kdPengajuan) return NextResponse.json({ success: false, message: "Kode Pengajuan tidak ditemukan" }, { status: 400 });

  const supabase = await createClient();
  try {
    const { data: attachment, error } = await supabase.from("t_pengajuan_files").select("*").eq("kdpngajuan", kdPengajuan);
    if (error || !attachment) return NextResponse.json({ success: false, message: "Pengajuan tidak ditemukan" }, { status: 404 });
    return NextResponse.json({ success: true, message: "Pengajuan ditemukan", data: attachment }, { status: 200 });
  } catch (error) {
    console.warn("Terjadi kesalahan pada server", error);
    return NextResponse.json({ success: false, message: "Terjadi kesalahan pada server" }, { status: 500 });
  }
}
