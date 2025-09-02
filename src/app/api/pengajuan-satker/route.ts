/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { formatCondition } from "@/helpers/formatCondition";
import { getUniqueKdSatker } from "@/helpers/generateKdSatker";
import { getCurrentUser, isExpiredToken } from "@/utils/authUtils";
import { getRequiredDocuments } from "@/helpers/getRequiredDocuments";
import { cookies } from "next/headers";

const conditionFieldMap: { [key: string]: string } = {
  "2": "nmsatker",
  "3": "kdkppn",
  "4": "kdjnssat",
  "5": "kddekon",
};

const extractFilesFromFormData = (body: FormData, expectedCount: number) => {
  const fileNames: string[] = [];

  for (let i = 0; i < expectedCount; i++) {
    const filePath = body.get(`files[${i}]`) as string;
    if (filePath) {
      fileNames.push(filePath);
    }
  }

  return fileNames;
};

const saveFilesToDatabase = async (supabase: any, pengajuanId: string, filePaths: string[], requiredDocuments: string[]) => {
  const fileRecords = filePaths.map((filePath, index) => ({
    kdpngajuan: pengajuanId,
    file_path: filePath,
    document_type: requiredDocuments[index] || `Dokumen ${index + 1}`,
    uploaded_at: new Date().toISOString(),
  }));

  const { error: fileError } = await supabase.from("t_pengajuan_files").insert(fileRecords);

  return fileError;
};

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const cookieStore = await cookies();

  try {
    const currentUser = await getCurrentUser();
    const body = await request.formData();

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
    const condition = body.get("condition");

    if (currentUser.role !== "KL") {
      return NextResponse.json(
        {
          success: false,
          message: "Anda tidak berhak melakukan pengajuan",
        },
        { status: 403 }
      );
    }

    if (condition === "create") {
      const rawData = body.get("data") as string;
      const data = JSON.parse(rawData);

      if (!data || !data.nmsatker || !data.kdlokasi || !data.kdkabkota || !data.kddept || !data.kdunit || !data.kdkppn || !data.kddekon || !data.kdjnssat || !data.alamat) {
        return NextResponse.json(
          {
            success: false,
            message: "Payload tidak lengkap.",
          },
          { status: 400 }
        );
      }

      if (data.kddept !== currentUser.kddept || data.kdunit !== currentUser.kdunit) {
        return NextResponse.json(
          {
            success: false,
            message: "Anda tidak berhak mengajukan satuan kerja baru ke unit tersebut",
          },
          { status: 403 }
        );
      }

      const fieldsToUpdate = Object.keys(data);
      if (fieldsToUpdate.length !== 9) {
        return NextResponse.json(
          {
            success: false,
            message: "Apa yang sebenarnya ingin diubah?",
          },
          { status: 400 }
        );
      }

      const requiredDocuments = getRequiredDocuments("1");
      const filePaths = extractFilesFromFormData(body, requiredDocuments.length);

      if (filePaths.length !== requiredDocuments.length) {
        return NextResponse.json(
          {
            success: false,
            message: `Semua ${requiredDocuments.length} dokumen wajib diupload. ${filePaths.length} dokumen diterima.`,
          },
          { status: 400 }
        );
      }

      const kdsatker = await getUniqueKdSatker();
      const { data: existingSatker, error: checkError } = await supabase.from("t_satker").select("kdsatker").eq("kdsatker", kdsatker).maybeSingle();

      if (checkError) {
        return NextResponse.json(
          {
            success: false,
            message: "Gagal memvalidasi data satker",
            error: checkError,
          },
          { status: 500 }
        );
      }

      if (existingSatker) {
        return NextResponse.json(
          {
            success: false,
            message: `Satker dengan kode ${existingSatker.kdsatker} tersebut sudah ada.`,
          },
          { status: 409 }
        );
      }

      const payload = {
        ...data,
        updater,
        pengusul: updater,
        tipepngajuan: "Pengajuan Satker Baru",
        kdsatker,
      };

      const { data: insertedPengajuan, error: insertError } = await supabase.from("t_pengajuan").insert(payload).select("kdpngajuan").single();

      if (insertError) {
        return NextResponse.json(
          {
            success: false,
            message: "Gagal menyimpan pengajuan",
            error: insertError,
          },
          { status: 500 }
        );
      }

      const fileError = await saveFilesToDatabase(supabase, insertedPengajuan.kdpngajuan, filePaths, requiredDocuments);

      if (fileError) {
        return NextResponse.json(
          {
            success: false,
            message: "Pengajuan berhasil disimpan tetapi gagal menyimpan file",
            error: fileError,
          },
          { status: 500 }
        );
      }

      return NextResponse.json(
        {
          success: true,
          message: `Pengajuan satker baru berhasil disimpan dengan calon kode ${kdsatker}`,
        },
        { status: 201 }
      );
    } else if (condition === "update") {
      const rawData = body.get("changeData") as string;
      const changeData = JSON.parse(rawData);
      const kdsatker = body.get("kdsatker") as string;
      const updateCondition = body.get("updateCondition") as string;

      if (!changeData || !kdsatker || !updateCondition) {
        return NextResponse.json(
          {
            success: false,
            message: "Payload tidak lengkap.",
          },
          { status: 400 }
        );
      }

      const fieldsToUpdate = Object.keys(changeData);
      if (fieldsToUpdate.length !== 1) {
        return NextResponse.json(
          {
            success: false,
            message: "Apa yang sebenarnya ingin diubah?",
          },
          { status: 400 }
        );
      }

      const fieldToUpdate = fieldsToUpdate[0];
      const newValue = changeData[fieldToUpdate];

      if (conditionFieldMap[updateCondition] !== fieldToUpdate) {
        return NextResponse.json(
          {
            success: false,
            message: `${fieldToUpdate} tidak dapat diubah.`,
          },
          { status: 400 }
        );
      }

      if (!newValue) {
        return NextResponse.json(
          {
            success: false,
            message: "Nilai tidak boleh kosong.",
          },
          { status: 400 }
        );
      }

      const requiredDocuments = getRequiredDocuments(updateCondition);
      const filePaths = extractFilesFromFormData(body, requiredDocuments.length);

      if (filePaths.length !== requiredDocuments.length) {
        return NextResponse.json(
          {
            success: false,
            message: `Semua ${requiredDocuments.length} dokumen wajib diupload untuk jenis perubahan ini. ${filePaths.length} dokumen diterima.`,
          },
          { status: 400 }
        );
      }

      const { data: originalData, error: originalError } = await supabase.from("t_satker").select("*").eq("kdsatker", kdsatker).single();

      if (originalError || !originalData) {
        return NextResponse.json(
          {
            success: false,
            message: "Satker tidak ditemukan.",
          },
          { status: 400 }
        );
      }

      if (currentUser.kddept !== originalData.kddept || currentUser.kdunit !== originalData.kdunit) {
        return NextResponse.json(
          {
            success: false,
            message: "Anda tidak berhak mengajukan perubahan data satker pada unit tersebut",
          },
          { status: 403 }
        );
      }

      const submissionData = {
        ...originalData,
        ...changeData,
        updater,
        pengusul: updater,
        tglupdate: originalData.tglupdate ?? new Date().toISOString(),
        tgupdate: new Date().toISOString(),
        tipepngajuan: formatCondition(updateCondition),
      };

      const { data: insertedPengajuan, error: insertError } = await supabase.from("t_pengajuan").insert(submissionData).select("kdpngajuan").single();

      if (insertError) {
        return NextResponse.json(
          {
            success: false,
            message: "Gagal menyimpan pengajuan",
            error: insertError,
          },
          { status: 500 }
        );
      }

      const fileError = await saveFilesToDatabase(supabase, insertedPengajuan.kdpngajuan, filePaths, requiredDocuments);

      if (fileError) {
        return NextResponse.json(
          {
            success: false,
            message: "Pengajuan berhasil disimpan tetapi gagal menyimpan file",
            error: fileError,
          },
          { status: 500 }
        );
      }

      return NextResponse.json(
        {
          success: true,
          message: "Pengajuan berhasil disimpan",
        },
        { status: 201 }
      );
    } else {
      return NextResponse.json(
        {
          success: false,
          message: "Apa yang sebenarnya ingin dilakukan?",
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("Terjadi kesalahan:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Terjadi Kesalahan pada server",
        error,
      },
      { status: 500 }
    );
  }
}
