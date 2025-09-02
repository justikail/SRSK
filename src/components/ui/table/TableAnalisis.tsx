"use client";
import type { AttachmentFile, Pengajuan } from "@/types";
import { useState } from "react";
import { Check, Trash2 } from "lucide-react";
import PagingNumbers from "@/components/ui/PagingNumbers";
import Sorting from "@/components/ui/Sorting";
import Swal from "sweetalert2";
import LampiranModal from "@/components/ui/modal/Lampiran";

export default function TableAnalisis({ dataSatker }: { dataSatker: Pengajuan[] }) {
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<10 | 25 | 50>(10);
  const [loading, setLoading] = useState<boolean>(false);
  const [attachmentFiles, setAttachmentFiles] = useState<AttachmentFile[]>([]);
  const [selectedPengajuan, setSelectedPengajuan] = useState<number | null>(null);
  const [spawnModal, setSpawnModal] = useState<boolean>(false);
  const [expandedFiles, setExpandedFiles] = useState<Set<number>>(new Set());
  const [nmSatker, setNmSatker] = useState<string | null>(null);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const filteredData = dataSatker
    .filter((item) => item.nmsatker.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => (sortOrder === "newest" ? new Date(b.tgupdate).getTime() - new Date(a.tgupdate).getTime() : new Date(a.tgupdate).getTime() - new Date(b.tgupdate).getTime()));
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const currentItems = filteredData.slice(startIndex, startIndex + itemsPerPage);

  const handleAction = async (e: React.FormEvent<HTMLElement>, kdpngajuan: number, kdsatker: string, nmsatker: string, action: string) => {
    e.preventDefault();

    const mappingAction = (action: string) => {
      switch (action) {
        case "accept":
          return "Setujui";
        default:
          return "Tolak";
      }
    };

    const { value: catatan, isConfirmed } = await Swal.fire({
      title: `${mappingAction(action)} Pengajuan`,
      html: `
        <div style="text-align: left; margin-bottom: 1em;">
          <strong>Detail Pengajuan:</strong><br>
          <div style="background: #f8f9fa; padding: 0.75em; border-radius: 4px; margin: 0.5em 0;">
            <b>Kode Pengajuan:</b> ${kdpngajuan}<br>
            <b>Kode Satker:</b> ${kdsatker}<br>
            <b>Nama Satker:</b> ${nmsatker}
          </div>
        </div>
        <div style="text-align: left;">
          <label for="catatan-input" style="display: block; margin-bottom: 0.5em; font-weight: bold;">
            Catatan <span style="color: red;">*</span>
          </label>
          <textarea 
            id="catatan-input" 
            placeholder="Masukkan catatan untuk ${mappingAction(action)} pengajuan ini..." 
            style="width: 100%; height: 100px; padding: 8px; border: 1px solid #ddd; border-radius: 4px; font-family: inherit; resize: vertical; box-sizing: border-box;"
          ></textarea>
          <small style="color: #666; font-size: 12px;">
            Catatan wajib diisi sebelum melanjutkan proses ${mappingAction(action).toLowerCase()} pengajuan.
          </small>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: `${mappingAction(action)} Pengajuan`,
      cancelButtonText: "Batal",
      confirmButtonColor: action === "accept" ? "#0D6E4B" : "#ED1C24",
      cancelButtonColor: "#6c757d",
      focusConfirm: false,
      allowOutsideClick: false,
      preConfirm: () => {
        const textarea = document.getElementById("catatan-input") as HTMLTextAreaElement;
        const value = textarea.value.trim();

        if (!value) {
          Swal.showValidationMessage("Wajib memberikan catatan untuk me-" + mappingAction(action) + " pengajuan ini!");
          return false;
        }

        if (value.length < 10) {
          Swal.showValidationMessage("Catatan minimal 10 karakter!");
          return false;
        }

        if (value.length > 500) {
          Swal.showValidationMessage("Catatan maksimal 500 karakter!");
          return false;
        }

        return value;
      },
    });

    if (!isConfirmed || !catatan) {
      return;
    }

    const finalConfirmation = await Swal.fire({
      title: "Konfirmasi Akhir",
      icon: "question",
      html: `
        <div style="text-align: left; padding: 0 1em;">
          <p>Anda akan <strong>${mappingAction(action)}</strong> pengajuan dengan catatan:</p>
          <div style="background: #f8f9fa; padding: 0.75em; border-radius: 4px; margin: 1em 0; border-left: 4px solid #155263;">
            <em>"${catatan}"</em>
          </div>
          <p>Apakah Anda yakin ingin melanjutkan?</p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: "Ya, Lanjutkan!",
      cancelButtonText: "Batal",
      confirmButtonColor: "#155263",
      cancelButtonColor: "#d33",
    });

    if (!finalConfirmation.isConfirmed) return;

    try {
      setLoading(true);
      Swal.fire({
        title: "Memproses Pengajuan...",
        text: "Mohon tunggu sebentar.",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const response = await fetch("/api/perubahan-pengajuan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          kdpngajuan,
          catatan: catatan,
        }),
      });

      const result = await response.json();
      if (!result.success) {
        Swal.fire({ icon: "error", title: "Gagal memperbarui data", text: result?.message });
        return;
      }

      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: `Pengajuan berhasil di${mappingAction(action).toLowerCase()}.`,
        timer: 3000,
        showConfirmButton: false,
      });

      window.location.reload();
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Terjadi kesalahan tidak diketahui.";
      Swal.fire({ icon: "error", title: "Gagal Memproses", text: msg });
      console.error("Gagal mengirim perubahan:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewAttachments = async (kdPengajuan: number, nmSatker: string) => {
    setSelectedPengajuan(kdPengajuan);
    setNmSatker(nmSatker);
    setSpawnModal(true);
    setLoading(true);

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
      setLoading(false);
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
          <h3 className="text-2xl font-bold text-[#155263]">Analisis Pengajuan Satker</h3>
          <Sorting itemsPerPage={itemsPerPage} setItemsPerPage={setItemsPerPage} sortOrder={sortOrder} setSortOrder={setSortOrder} searchTerm={searchTerm} setSearchTerm={setSearchTerm} setCurrentPage={setCurrentPage} />
        </div>

        <div className="overflow-auto">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-[#D9EEF2] text-[#155263] font-semibold">
              <tr>
                {["Kode Pengajuan", "Tanggal Pengajuan", "Nama Satker", "Pengusul", "Lampiran", "Tipe Pengajuan", "Analisis"].map((header) => (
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
                    <td className="px-4 py-2 text-center">{item.updater}</td>
                    <td className="px-4 py-2 text-center">
                      <button onClick={() => handleViewAttachments(item.kdpngajuan, item.nmsatker)} className="bg-[#155263] cursor-pointer text-white px-3 py-1 rounded text-xs hover:bg-[#0f3d47] transition-colors">
                        Lihat Lampiran
                      </button>
                    </td>
                    <td className="px-4 py-2 text-center">{item.tipepngajuan}</td>
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        <button title="Tolak" type="button" disabled={loading} onClick={(e) => handleAction(e, item.kdpngajuan, item.kdsatker, item.nmsatker, "reject")} className="p-2 cursor-pointer rounded-md bg-[#FAD1D1]">
                          <Trash2 className="w-4 h-4 text-[#ED1C24]" />
                        </button>
                        <button title="Setujui" type="button" disabled={loading} onClick={(e) => handleAction(e, item.kdpngajuan, item.kdsatker, item.nmsatker, "accept")} className="p-2 cursor-pointer rounded-md bg-[#C7F1E0]">
                          <Check className="w-4 h-4 text-[#0D6E4B]" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="border-t border-gray-100">
                  <td colSpan={7} className="px-4 py-2 text-center">
                    Tidak ada data yang harus ditampilkan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mt-4 text-sm text-gray-500 gap-3">
          <p>
            Menampilkan {startIndex + 1} sampai {Math.min(startIndex + itemsPerPage, filteredData.length)} dari {filteredData.length} entri
          </p>
          <PagingNumbers totalPages={totalPages} setCurrentPage={setCurrentPage} currentPage={currentPage} />
        </div>
      </div>

      {spawnModal && (
        <LampiranModal nmSatker={nmSatker} toggleFileExpansion={toggleFileExpansion} expandedFiles={expandedFiles} loading={loading} selectedPengajuan={selectedPengajuan} closeModal={handleCloseModal} attachmentFiles={attachmentFiles} />
      )}
    </>
  );
}
