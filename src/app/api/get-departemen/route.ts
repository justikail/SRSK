import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();

  const { data: deptData, error } = await supabase.from("t_dept").select("*");

  if (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data departemen",
        error: error.message,
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      success: true,
      message: "Berhasil mengambil data departemen",
      totalData: deptData.length,
      data: deptData,
    },
    { status: 200 }
  );
}
