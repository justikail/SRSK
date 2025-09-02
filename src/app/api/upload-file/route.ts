import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, hasPermission, isExpiredToken } from "@/utils/authUtils";
import { mkdir, writeFile } from "fs/promises";
import { cookies } from "next/headers";
import path from "path";

export async function POST(request: NextRequest) {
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

    if (!hasPermission(currentUser, { requiredRole: "KL" })) {
      return NextResponse.json({ success: false, message: "Anda tidak berhak mengupload file" }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ success: false, message: "Tidak ada file yang diupload" }, { status: 400 });
    }

    const MAX_SIZE = 20 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ success: false, message: "Ukuran file terlalu besar (maksimal 20MB)" }, { status: 413 });
    }

    const allowedTypes = ["application/pdf"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ success: false, message: "Tipe file tidak diizinkan" }, { status: 415 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const fileExt = path.extname(file.name).toLowerCase();
    if (fileExt !== ".pdf") {
      return NextResponse.json(
        {
          success: false,
          message: "Tipe file tidak diizinkan",
        },
        { status: 415 }
      );
    }
    const pathFile = `/public/asset/berkas-lampiran/${currentUser.kddept}${currentUser.kdunit}/`;
    const uploadDir = path.join(process.cwd(), pathFile);
    await mkdir(uploadDir, { recursive: true });
    const uniqueFilename = `${Date.now()}-${currentUser.kddept}${currentUser.kdunit}${fileExt}`;
    const filePath = path.join(uploadDir, uniqueFilename);

    await writeFile(filePath, buffer);

    return NextResponse.json({
      success: true,
      message: "Berhasil mengupload file",
      data: {
        name: uniqueFilename,
        size: file.size,
        type: file.type,
        path: `${pathFile}${uniqueFilename}`,
      },
    });
  } catch (error) {
    console.error("File upload error:", error);
    return NextResponse.json({ success: false, message: "Gagal mengupload file" }, { status: 500 });
  }
}
