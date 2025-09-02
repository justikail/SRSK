import TablePengajuanKu from "@/components/ui/table/TablePengajuanKu";
import type { Pengajuan } from "@/types";
import { getPengajuan } from "@/helpers/getPengajuan";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "SRSK: Sistem Referensi Satker Kemenkeu - Halaman Tinjau Pengajuanku",
};

export default async function PengajuanKu() {
  const data = await getPengajuan();
  const unAcceptPengajuan = data?.filter((pengajuan) => pengajuan.sttspngajuan === "Diproses");

  return <TablePengajuanKu dataSatker={unAcceptPengajuan as Pengajuan[]} />;
}
