import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);
  const dept = searchParams.get("dept");

  if (dept) {
    const { data: unitByDept, error } = await supabase.from("t_unit").select("*").eq("kddept", dept);
    if (error) {
      return NextResponse.json(
        {
          success: false,
          message: "Gagal mengambil data unit",
          error: error.message,
        },
        { status: 500 }
      );
    }
    return NextResponse.json(
      {
        success: true,
        message: "Berhasil mengambil data unit",
        totalData: unitByDept.length,
        data: unitByDept,
      },
      { status: 200 }
    );
  }

  const { data: unitData, error } = await supabase.from("t_unit").select("*");

  if (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data unit",
        error: error.message,
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      success: true,
      message: "Berhasil mengambil data unit",
      totalData: unitData.length,
      data: unitData,
    },
    { status: 200 }
  );
}
