import TableAnalisis from "@/components/ui/table/TableAnalisis";
import type { Pengajuan } from "@/types";
import { getPengajuan } from "@/helpers/getPengajuan";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "SRSK: Sistem Referensi Satker Kemenkeu - Halaman Analisis Pengajuan",
};

export default async function AnalisisPengajuan() {
  const data = await getPengajuan();
  const unAcceptPengajuan = data?.filter((pengajuan) => pengajuan.sttspngajuan === "Diproses");

  return <TableAnalisis dataSatker={unAcceptPengajuan as Pengajuan[]} />;
}
