"use client";
import type { Satker } from "@/types";
import { useState } from "react";
import FormSatkerPerubahan from "@/kl/pengajuan-satker/components/FormSatkerPerubahan";
import FormSatkerBaru from "@/kl/pengajuan-satker/components/FormSatkerBaru";

export default function FormPengajuan({ dataSatker, myDept, myUnit }: { dataSatker: Satker[]; myDept: string; myUnit: string }) {
  const [jenisAjuan, setJenisAjuan] = useState<string>("1");

  return (
    <div className="bg-white mt-6 p-6 rounded-lg shadow-inner">
      <div className="flex justify-between">
        <h3 className="text-2xl font-bold text-[#155263]">Form Pengajuan Satker</h3>
      </div>

      <div className="mt-6 w-full text-sm text-[#155263]">
        <label className="block font-medium mb-2">Jenis Pengajuan:</label>
        <select value={jenisAjuan} onChange={(e) => setJenisAjuan(e.target.value)} className="mt-1 border rounded px-3 py-2 bg-[#E4F6F6] w-full text-sm">
          <option value={"1"}>Pengajuan Satker Baru</option>
          <option value={"2"}>Perubahan Nama Satker</option>
          <option value={"3"}>Perubahan KPPN</option>
          <option value={"4"}>Perubahan Jenis Satker</option>
          <option value={"5"}>Perubahan Kewenangan</option>
        </select>
      </div>

      {jenisAjuan !== "1" ? <FormSatkerPerubahan dataSatker={dataSatker} condition={jenisAjuan} /> : <FormSatkerBaru myDept={myDept} myUnit={myUnit} />}
    </div>
  );
}
