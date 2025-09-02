import Image from "next/image";
import SidebarNav from "@/components/layout/SidebarNav";
import React from "react";

export default function Sidebar({ role }: { role: string }) {
  return (
    <aside className="w-64 bg-white border-r border-gray-200 p-4 flex flex-col justify-between">
      <div>
        <div className="flex flex-col items-center mb-6">
          <Image src="/asset/Kemenkeu.svg" alt="Logo" width={300} height={80} className="w-[300px] h-[80px]" />
          <h1 className="text-center text-[#155263] font-semibold text-lg mt-2 leading-tight">
            Sistem Rekomendasi
            <br />
            Satker Kemenkeu
          </h1>
        </div>

        <SidebarNav role={role} />
      </div>
    </aside>
  );
}
