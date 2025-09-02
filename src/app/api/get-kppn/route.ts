import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);
  const prov = searchParams.get("prov");

  if (prov) {
    const { data: kppnByProv, error } = await supabase.from("t_kppn").select("*").eq("kdlokasi", prov);
    if (error) {
      return NextResponse.json(
        {
          success: false,
          message: "Gagal mengambil data kppn",
          error: error.message,
        },
        { status: 500 }
      );
    }
    return NextResponse.json(
      {
        success: true,
        message: "Berhasil mengambil data kppn",
        totalData: kppnByProv.length,
        data: kppnByProv,
      },
      { status: 200 }
    );
  }

  const { data: kppnData, error } = await supabase.from("t_kppn").select("*");

  if (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data kppn",
        error: error.message,
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      success: true,
      message: "Berhasil mengambil data kppn",
      totalData: kppnData.length,
      data: kppnData,
    },
    { status: 200 }
  );
}
