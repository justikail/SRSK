import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser, hasPermission, isExpiredToken } from "@/utils/authUtils";
import { cookies } from "next/headers";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const kdsatker = searchParams.get("kdsatker");
  const cookieStore = await cookies();

  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || !currentUser.role || !currentUser.exp || !currentUser.kddept || !currentUser.kdunit) {
      cookieStore.delete("auth");
      return NextResponse.json({ success: false, message: "Anda tidak berhak mengupload file" }, { status: 403 });
    }

    if (isExpiredToken(currentUser.exp)) {
      cookieStore.delete("auth");
      return NextResponse.json({ success: false, message: "Token sudah tidak berlaku, silakan login kembali" }, { status: 400 });
    }

    if (!kdsatker) {
      return NextResponse.json({ success: false, message: "Apa yang anda lakukan?" }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: satker, error } = await supabase.from("v_satker_lengkap").select("*").eq("kdsatker", kdsatker).single();

    if (error || !satker) {
      return NextResponse.json({ success: false, message: "Satker tidak ditemukan" }, { status: 404 });
    }

    if (currentUser.role === "KL") {
      if (!hasPermission(currentUser, { requiredDept: satker.kddept, requiredUnit: satker.kdunit })) {
        return NextResponse.json({ success: false, message: "Anda tidak berhak mengakses data satker ini" }, { status: 403 });
      }
    }

    if (currentUser.role === "ABID") {
      if (!hasPermission(currentUser, { requiredDept: satker.kddept })) {
        return NextResponse.json({ success: false, message: "Anda tidak berhak mengakses data satker ini" }, { status: 403 });
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: "Berhasil mendapatkan info satker",
        data: satker,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Terjadi kesalahan pada server:", error);
    return NextResponse.json({ success: false, message: "Terjadi kesalahan pada server" }, { status: 500 });
  }
}
