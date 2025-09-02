/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser, isExpiredToken } from "@/utils/authUtils";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const cookieStore = await cookies();
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || !currentUser.username || !currentUser.role || !currentUser.exp) {
      cookieStore.delete("auth");
      return NextResponse.json(
        {
          success: false,
          message: "Anda harus login terlebih dahulu",
        },
        { status: 401 }
      );
    }

    if (isExpiredToken(currentUser.exp)) {
      cookieStore.delete("auth");
      return NextResponse.json(
        {
          success: false,
          message: "Token sudah tidak berlaku, silakan login kembali",
        },
        { status: 400 }
      );
    }

    const updater = currentUser.username;

    if (currentUser.role !== "ABID") {
      return NextResponse.json(
        {
          success: false,
          message: "Anda tidak berhak melakukan pengajuan",
        },
        { status: 403 }
      );
    }
    const { action, kdpngajuan, catatan } = await request.json();

    if (!action || !kdpngajuan || !catatan) {
      return NextResponse.json(
        {
          success: false,
          message: "Semua field (action, kdpngajuan, catatan) wajib diisi",
        },
        { status: 400 }
      );
    }

    const validActions = ["accept", "reject"];
    if (!validActions.includes(action)) {
      return NextResponse.json(
        {
          success: false,
          message: "Perubahan tidak diizinkan",
        },
        { status: 403 }
      );
    }

    if (isNaN(kdpngajuan)) {
      return NextResponse.json(
        {
          success: false,
          message: "Kode pengajuan tidak valid",
        },
        { status: 400 }
      );
    }

    if (typeof catatan !== "string" || catatan.trim().length < 10) {
      return NextResponse.json(
        {
          success: false,
          message: "Catatan minimal harus 10 karakter",
        },
        { status: 400 }
      );
    }

    if (catatan.trim().length > 500) {
      return NextResponse.json(
        {
          success: false,
          message: "Catatan maksimal 500 karakter",
        },
        { status: 400 }
      );
    }

    const statusMapping = {
      accept: "Disetujui",
      reject: "Ditolak",
    };

    const newStatus = statusMapping[action as keyof typeof statusMapping];
    const currentTimestamp = new Date().toISOString();

    const { data: pengajuanData, error: pengajuanError } = await supabase.from("t_pengajuan").select("*").eq("kdpngajuan", kdpngajuan).single();

    if (pengajuanError || !pengajuanData) {
      return NextResponse.json(
        {
          success: false,
          message: "Data pengajuan tidak ditemukan atau tidak dapat diakses",
        },
        { status: 404 }
      );
    }

    if (pengajuanData.sttspngajuan === "Diterima") {
      return NextResponse.json(
        {
          success: false,
          message: "Pengajuan sudah diterima, tidak dapat dirubah",
        },
        { status: 400 }
      );
    }

    if (action === "accept") {
      const { error: updatePengajuanError } = await supabase
        .from("t_pengajuan")
        .update({
          sttspngajuan: newStatus,
          tgupdate: currentTimestamp,
          updater: "Fahmi",
        })
        .eq("kdpngajuan", kdpngajuan);

      if (updatePengajuanError) {
        return NextResponse.json(
          {
            success: false,
            message: "Gagal memperbarui status pengajuan",
          },
          { status: 500 }
        );
      }

      const { kdpngajuan: _, sttspngajuan: __, tipepngajuan: ___, pengusul: ____, ...satkerData } = pengajuanData;
      const satkerPayload = {
        ...satkerData,
        tgupdate: currentTimestamp,
        updater,
      };

      const { data: existingSatker, error: selectSatkerError } = await supabase.from("t_satker").select("kdsatker").eq("kdsatker", pengajuanData.kdsatker).single();

      if (selectSatkerError && selectSatkerError.code !== "PGRST116") {
        return NextResponse.json(
          {
            success: false,
            message: "Gagal memeriksa data satker",
          },
          { status: 500 }
        );
      }

      try {
        if (existingSatker) {
          const { error: updateSatkerError } = await supabase.from("t_satker").update(satkerPayload).eq("kdsatker", pengajuanData.kdsatker);

          if (updateSatkerError) {
            return NextResponse.json(
              {
                success: false,
                message: "Gagal memperbarui data satker",
              },
              { status: 500 }
            );
          }

          const { data: existingCatatan, error: selectCatatanError } = await supabase.from("t_catatan").select("kdcatatan").eq("kdpngajuan", kdpngajuan).single();

          if (selectCatatanError && selectCatatanError.code !== "PGRST116") {
            return NextResponse.json(
              {
                success: false,
                message: "Gagal memeriksa data catatan",
              },
              { status: 500 }
            );
          }

          if (existingCatatan) {
            const { error: updateCatatanError } = await supabase
              .from("t_catatan")
              .update({
                catatan: catatan.trim(),
                updater: "Fahmi",
                created_at: currentTimestamp,
              })
              .eq("kdpngajuan", kdpngajuan);

            if (updateCatatanError) {
              return NextResponse.json(
                {
                  success: false,
                  message: "Gagal memperbarui catatan",
                },
                { status: 500 }
              );
            }
          } else {
            const { error: insertCatatanError } = await supabase.from("t_catatan").insert({
              kdpngajuan: kdpngajuan,
              catatan: catatan.trim(),
              updater: "Fahmi",
            });

            if (insertCatatanError) {
              return NextResponse.json(
                {
                  success: false,
                  message: "Gagal menyimpan catatan",
                },
                { status: 500 }
              );
            }
          }

          return NextResponse.json(
            {
              success: true,
              message: `Pengajuan telah diterima, satker telah diperbarui, dan catatan telah disimpan`,
            },
            { status: 200 }
          );
        } else {
          const { error: insertSatkerError } = await supabase.from("t_satker").insert(satkerPayload);

          if (insertSatkerError) {
            return NextResponse.json(
              {
                success: false,
                message: "Gagal membuat data satker baru",
              },
              { status: 500 }
            );
          }

          const { data: existingCatatan, error: selectCatatanError } = await supabase.from("t_catatan").select("kdcatatan").eq("kdpngajuan", kdpngajuan).single();

          if (selectCatatanError && selectCatatanError.code !== "PGRST116") {
            return NextResponse.json(
              {
                success: false,
                message: "Gagal memeriksa data catatan",
              },
              { status: 500 }
            );
          }

          if (existingCatatan) {
            const { error: updateCatatanError } = await supabase
              .from("t_catatan")
              .update({
                catatan: catatan.trim(),
                updater: "Fahmi",
                created_at: currentTimestamp,
              })
              .eq("kdpngajuan", kdpngajuan);

            if (updateCatatanError) {
              return NextResponse.json(
                {
                  success: false,
                  message: "Gagal memperbarui catatan",
                },
                { status: 500 }
              );
            }
          } else {
            const { error: insertCatatanError } = await supabase.from("t_catatan").insert({
              kdpngajuan: kdpngajuan,
              catatan: catatan.trim(),
              updater: "Fahmi",
            });

            if (insertCatatanError) {
              return NextResponse.json(
                {
                  success: false,
                  message: "Gagal menyimpan catatan",
                },
                { status: 500 }
              );
            }
          }

          return NextResponse.json(
            {
              success: true,
              message: `Pengajuan telah diterima, satker baru telah dibuat, dan catatan telah disimpan`,
            },
            { status: 200 }
          );
        }
      } catch (error) {
        console.error("Unexpected error in accept flow:", error);
        return NextResponse.json(
          {
            success: false,
            message: "Terjadi kesalahan tidak terduga saat memproses pengajuan",
          },
          { status: 500 }
        );
      }
    } else {
      const { error: updateError } = await supabase
        .from("t_pengajuan")
        .update({
          updater: "Fahmi",
          sttspngajuan: newStatus,
          tgupdate: currentTimestamp,
        })
        .eq("kdpngajuan", kdpngajuan);

      if (updateError) {
        return NextResponse.json(
          {
            success: false,
            message: "Gagal memperbarui data pengajuan",
          },
          { status: 500 }
        );
      }

      const { data: existingCatatan, error: selectCatatanError } = await supabase.from("t_catatan").select("kdcatatan").eq("kdpngajuan", kdpngajuan).single();

      if (selectCatatanError && selectCatatanError.code !== "PGRST116") {
        return NextResponse.json(
          {
            success: false,
            message: "Gagal memeriksa data catatan",
          },
          { status: 500 }
        );
      }

      if (existingCatatan) {
        const { error: updateCatatanError } = await supabase
          .from("t_catatan")
          .update({
            catatan: catatan.trim(),
            updater: "Fahmi",
            created_at: currentTimestamp,
          })
          .eq("kdpngajuan", kdpngajuan);

        if (updateCatatanError) {
          return NextResponse.json(
            {
              success: false,
              message: "Gagal memperbarui catatan",
            },
            { status: 500 }
          );
        }
      } else {
        const { error: insertCatatanError } = await supabase.from("t_catatan").insert({
          kdpngajuan: kdpngajuan,
          catatan: catatan.trim(),
          updater: "Fahmi",
        });

        if (insertCatatanError) {
          return NextResponse.json(
            {
              success: false,
              message: "Gagal menyimpan catatan",
            },
            { status: 500 }
          );
        }
      }

      return NextResponse.json(
        {
          success: true,
          message: "Pengajuan telah ditolak dan catatan telah disimpan",
        },
        { status: 200 }
      );
    }
  } catch (error) {
    console.error("Unexpected error in accept flow:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Terjadi kesalahan pada server",
      },
      { status: 500 }
    );
  }
}
