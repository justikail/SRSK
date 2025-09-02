"use client";
import type { AttachmentFile, Pengajuan } from "@/types";
import { useState } from "react";
import { formatStatAjuan } from "@/helpers/formatStatAjuan";
import PagingNumbers from "@/components/ui/PagingNumbers";
import Sorting from "@/components/ui/Sorting";
import Swal from "sweetalert2";
import LampiranModal from "@/components/ui/modal/Lampiran";

export default function TablePengajuanKu({ dataSatker }: { dataSatker: Pengajuan[] }) {
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<10 | 25 | 50>(10);
  const [attachmentFiles, setAttachmentFiles] = useState<AttachmentFile[]>([]);
  const [selectedPengajuan, setSelectedPengajuan] = useState<number | null>(null);
  const [spawnModal, setSpawnModal] = useState<boolean>(false);
  const [expandedFiles, setExpandedFiles] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [nmSatker, setNmSatker] = useState<string | null>(null);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const filteredData = dataSatker
    .filter((item) => item.nmsatker.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => (sortOrder === "newest" ? new Date(b.tgupdate).getTime() - new Date(a.tgupdate).getTime() : new Date(a.tgupdate).getTime() - new Date(b.tgupdate).getTime()));
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const currentItems = filteredData.slice(startIndex, startIndex + itemsPerPage);

  const handleViewAttachments = async (kdPengajuan: number, nmsatker: string) => {
    setSelectedPengajuan(kdPengajuan);
    setNmSatker(nmsatker);
    setSpawnModal(true);
    setIsLoading(true);

    try {
      const response = await fetch(`/api/get-attachment?id=${kdPengajuan}`);
      const result = await response.json();

      if (!result.success) {
        Swal.fire({ icon: "error", title: "Gagal mengambil data lampiran", text: result?.message });
        setAttachmentFiles([]);
        console.warn("Terjadi kesalahan", result.message);
        return;
      }

      setAttachmentFiles(result.data);
    } catch (error) {
      console.error("Gagal mengambil data lampiran:", error);
      setAttachmentFiles([]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFileExpansion = (fileId: number) => {
    const newExpanded = new Set(expandedFiles);
    if (newExpanded.has(fileId)) {
      newExpanded.delete(fileId);
    } else {
      newExpanded.add(fileId);
    }
    setExpandedFiles(newExpanded);
  };

  const handleCloseModal = () => {
    setSpawnModal(false);
    setSelectedPengajuan(null);
    setNmSatker(null);
    setAttachmentFiles([]);
    setExpandedFiles(new Set());
  };

  return (
    <>
      <div className="bg-white rounded-lg mt-6 p-6 shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl font-bold text-[#155263]">Tinjau Pengajuan Saya</h3>
          <Sorting itemsPerPage={itemsPerPage} setItemsPerPage={setItemsPerPage} sortOrder={sortOrder} setSortOrder={setSortOrder} searchTerm={searchTerm} setSearchTerm={setSearchTerm} setCurrentPage={setCurrentPage} />
        </div>

        <div className="overflow-auto">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-[#D9EEF2] text-[#155263] font-semibold">
              <tr>
                {["Kode Pengajuan", "Tanggal Pengajuan", "Nama Satker", "Lampiran", "Tipe Pengajuan", "Status Ajuan"].map((header) => (
                  <th key={header} className="px-4 py-2 text-center">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-[#333]">
              {currentItems && currentItems.length > 0 ? (
                currentItems.map((item, index) => (
                  <tr key={index} className="border-t border-gray-100">
                    <td className="px-4 py-2 text-center">{item.kdpngajuan}</td>
                    <td className="px-4 py-2 text-center">{item.tgupdate.split("T")[0]}</td>
                    <td className="px-4 py-2 text-center">{item.nmsatker}</td>
                    <td className="px-4 py-2 text-center">
                      <button onClick={() => handleViewAttachments(item.kdpngajuan, item.nmsatker)} className="bg-[#155263] cursor-pointer text-white px-3 py-1 rounded text-xs hover:bg-[#0f3d47] transition-colors">
                        Lihat Lampiran
                      </button>
                    </td>
                    <td className="px-4 py-2 text-center">{item.tipepngajuan}</td>
                    <td className="px-4 py-2 text-center">
                      <span className={`text-xs px-2 py-1 rounded-sm font-medium ${formatStatAjuan(item.sttspngajuan)}`}>{item.sttspngajuan}</span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="border-t border-gray-100">
                  <td colSpan={6} className="px-4 py-2 text-center">
                    Tidak ada data yang harus ditampilkan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mt-4 text-sm text-gray-500 gap-3">
          <p>
            Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, dataSatker.length)} of {dataSatker.length} entries
          </p>
          <PagingNumbers totalPages={totalPages} setCurrentPage={setCurrentPage} currentPage={currentPage} />
        </div>
      </div>

      {spawnModal && (
        <LampiranModal nmSatker={nmSatker} toggleFileExpansion={toggleFileExpansion} expandedFiles={expandedFiles} loading={isLoading} selectedPengajuan={selectedPengajuan} closeModal={handleCloseModal} attachmentFiles={attachmentFiles} />
      )}
    </>
  );
}
