"use client";
import type { Pengajuan } from "@/types";
import { useState } from "react";
import { formatStatAjuan } from "@/helpers/formatStatAjuan";
import CatatanModal from "@/components/ui/modal/Catatan";
import PagingNumbers from "@/components/ui/PagingNumbers";
import Sorting from "@/components/ui/Sorting";

export default function TablePengajuanHasil({ dataSatker, role }: { dataSatker: Pengajuan[]; role: string }) {
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState<10 | 25 | 50>(10);
  const [spawnModal, setSpawnModal] = useState<boolean>(false);
  const [selectedPengajuan, setSelectedPengajuan] = useState<number | null>(null);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const filteredData = dataSatker
    .filter((item) => item.nmsatker.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => (sortOrder === "newest" ? new Date(b.tgupdate).getTime() - new Date(a.tgupdate).getTime() : new Date(a.tgupdate).getTime() - new Date(b.tgupdate).getTime()));
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const currentItems = filteredData.slice(startIndex, startIndex + itemsPerPage);

  const handleOpenModal = (kodepengajuan: number) => {
    setSelectedPengajuan(kodepengajuan);
    setSpawnModal(true);
  };

  const handleCloseModal = () => {
    setSelectedPengajuan(null);
    setSpawnModal(false);
  };

  return (
    <>
      <div className="bg-white rounded-lg mt-6 p-6 shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl font-bold text-[#155263]">Daftar Pengajuan Selesai</h3>
          <Sorting itemsPerPage={itemsPerPage} setItemsPerPage={setItemsPerPage} sortOrder={sortOrder} setSortOrder={setSortOrder} searchTerm={searchTerm} setSearchTerm={setSearchTerm} setCurrentPage={setCurrentPage} />
        </div>

        <div className="overflow-auto">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-[#D9EEF2] text-[#155263] font-semibold">
              <tr>
                {["Nama Satker", "Kode Satker", ...(role === "ABID" ? ["Pengusul"] : []), "Tanggal Pengajuan", "Tipe Pengajuan", "Status Ajuan", "Catatan"].map((header, index) => (
                  <th key={index} className="px-4 py-2 text-center text-sm">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-[#333]">
              {currentItems && currentItems.length > 0 ? (
                currentItems.map((item) => (
                  <tr key={`${item.kdsatker}${item.kdpngajuan}`} className="border-t border-gray-100">
                    <td className="px-4 py-2">{item.nmsatker}</td>
                    <td className="px-4 text-center py-2">{item.kdsatker}</td>
                    {role === "ABID" && <td className="px-4 text-center py-2">{item.pengusul}</td>}
                    <td className="px-4 text-center py-2">{item.tgupdate.split("T")[0]}</td>
                    <td className="px-4 text-center py-2">{item.tipepngajuan}</td>
                    <td className="px-4 text-center py-2">
                      <span className={`text-xs px-2 py-1 rounded-sm font-medium bg-green-100 text-green-600 ${formatStatAjuan(item.sttspngajuan)}`}>{item.sttspngajuan}</span>
                    </td>
                    <td className="px-4 py-2 text-center text-sm">
                      <button onClick={() => handleOpenModal(item.kdpngajuan)} type="button" className="text-xs px-2 py-1 rounded-sm cursor-pointer font-medium bg-teal-500 hover:bg-teal-600 text-white transition-colors ">
                        LIHAT
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="border-t border-gray-100">
                  <td colSpan={role === "ABID" ? 7 : 6} className="px-4 py-2 text-center">
                    Tidak ada data yang harus ditampilkan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mt-4 text-sm text-gray-500 gap-3">
          <p>
            Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredData.length)} of {filteredData.length} entries
          </p>
          <PagingNumbers totalPages={totalPages} setCurrentPage={setCurrentPage} currentPage={currentPage} />
        </div>
      </div>

      <CatatanModal isOpen={spawnModal} onRequestClose={handleCloseModal} kdpngajuan={selectedPengajuan} />
    </>
  );
}
