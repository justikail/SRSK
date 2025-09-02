import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);
  const prov = searchParams.get("prov");

  if (prov) {
    const { data: kabkotaByProv, error } = await supabase.from("t_kabkota").select("*").eq("kdlokasi", prov);
    if (error) {
      return NextResponse.json(
        {
          success: false,
          message: "Gagal mengambil data kabupaten kota",
          error: error.message,
        },
        { status: 500 }
      );
    }
    return NextResponse.json(
      {
        success: true,
        message: "Berhasil mengambil data kabupaten kota",
        totalData: kabkotaByProv.length,
        data: kabkotaByProv,
      },
      { status: 200 }
    );
  }

  const { data: kabkotaData, error } = await supabase.from("t_kabkota").select("*");

  if (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data kabkota",
        error: error.message,
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      success: true,
      message: "Berhasil mengambil data kabupaten kota",
      totalData: kabkotaData.length,
      data: kabkotaData,
    },
    { status: 200 }
  );
}
