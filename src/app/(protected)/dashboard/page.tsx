import DashboardTime from "@/components/ui/DashboardTime";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "SRSK: Sistem Referensi Satker Kemenkeu - Halaman Dashboard",
};

export default function DashboardPage() {
  return (
    <div className="bg-white rounded-lg mt-6 p-6 shadow-inner relative">
      <div className="flex justify-between items-start">
        <h3 className="text-lg font-semibold text-[#155263]">Selamat datang!</h3>
        <DashboardTime />
      </div>
    </div>
  );
}
