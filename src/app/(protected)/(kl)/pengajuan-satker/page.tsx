import type { Satker } from "@/types";
import { getCurrentUser } from "@/utils/authUtils";
import { getSatker } from "@/helpers/getSatker";
import { Metadata } from "next";
import FormPengajuan from "@/components/ui/form/FormPengajuan";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "SRSK: Sistem Referensi Satker Kemenkeu - Halaman Pengajuan Satker",
};

export default async function PengajuanSatker() {
  const data = await getSatker();
  const user = await getCurrentUser();
  const cookieStore = await cookies();

  if (!user || !user.kddept || !user.kdunit) {
    cookieStore.delete("auth");
    return redirect("/");
  }

  const sameUnitSatker = data?.filter((satker) => satker.kddept == user.kddept && satker.kdunit == user.kdunit);

  return <FormPengajuan dataSatker={sameUnitSatker as Satker[]} myDept={user.kddept} myUnit={user.kdunit} />;
}
