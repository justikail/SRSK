import TablePengajuanSelesai from "@/components/ui/table/TablePengajuanSelesai";
import type { Pengajuan } from "@/types";
import { getCurrentUser } from "@/utils/authUtils";
import { getPengajuan } from "@/helpers/getPengajuan";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "SRSK: Sistem Referensi Satker Kemenkeu - Halaman Pengajuan Selesai",
};

export default async function PengajuanSelesai() {
  const data = await getPengajuan();
  const acceptedPengajuan = data?.filter((pengajuan) => pengajuan.sttspngajuan !== "Diproses");
  const currentUser = await getCurrentUser();
  const cookieStore = await cookies();

  if (!currentUser || !currentUser.role) {
    cookieStore.delete("auth");
    return redirect("/");
  }

  return <TablePengajuanSelesai dataSatker={acceptedPengajuan as Pengajuan[]} role={currentUser.role} />;
}
