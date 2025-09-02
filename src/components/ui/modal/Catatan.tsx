"use client";
import type { CatatanModalProps, Catatan } from "@/types";
import { useEffect, useState } from "react";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { formatDate } from "@/helpers/formatDate";

export default function CatatanModal({ isOpen, onRequestClose, kdpngajuan }: CatatanModalProps) {
  const [loading, setLoading] = useState(true);
  const [catatan, setCatatan] = useState<Catatan[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen || !kdpngajuan) return;
    setLoading(true);
    setError("");

    const fetchCatatan = async () => {
      try {
        const res = await fetch(`/api/get-catatan?kdpngajuan=${kdpngajuan}`);
        const data = await res.json();

        if (!data.success) {
          setError(data.message || "Gagal mengambil catatan.");
        } else {
          setCatatan(data.data);
        }
      } catch (err) {
        setError("Terjadi kesalahan.");
        console.error("Gagal mengambil catatan:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCatatan();
  }, [isOpen, kdpngajuan]);

  if (!isOpen) return null;
  const latestCatatan = catatan?.[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />

      <div className="relative max-w-2xl w-full mx-4 bg-white rounded-xl shadow-xl overflow-hidden z-10">
        <div className="bg-gradient-to-r from-teal-600 to-teal-700 px-4 py-3 flex items-center gap-3">
          <button type="button" onClick={onRequestClose} className="cursor-pointer text-white hover:text-teal-100 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-white font-medium text-sm">Catatan Satker</h2>
        </div>

        <div className="bg-gray-50 p-6 max-h-[500px] overflow-y-auto">
          <div className="mb-4 pb-2 border-b-2 border-teal-600">
            <h3 className="text-lg font-semibold text-teal-700">Catatan Terakhir</h3>
          </div>

          {loading ? (
            <div className="flex justify-center items-center text-teal-600">
              <svg className="animate-spin h-6 w-6 mr-2 text-teal-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
              </svg>
              <span>Memuat data...</span>
            </div>
          ) : error ? (
            <div className="text-center text-red-500">{error}</div>
          ) : !latestCatatan ? (
            <div className="text-center text-gray-500">Tidak ada catatan.</div>
          ) : (
            <>
              <div className="bg-white p-5 rounded-lg mb-6 shadow">
                <h4 className="text-xs font-semibold uppercase text-gray-700 mb-3 tracking-wide">Isi Catatan</h4>
                <p className="text-sm text-gray-600 whitespace-pre-line">{latestCatatan.catatan}</p>
              </div>

              <div className="flex flex-wrap gap-5">
                <div className="bg-white p-4 rounded-lg shadow flex-1 min-w-[200px]">
                  <div className="flex items-center gap-2 mb-2">
                    <User size={16} className="text-teal-600" />
                    <span className="text-xs font-semibold uppercase text-gray-700 tracking-wide">Penulis Catatan</span>
                  </div>
                  <p className="text-sm font-medium text-teal-700">{latestCatatan.updater}</p>
                </div>

                <div className="bg-white p-4 rounded-lg shadow flex-1 min-w-[200px]">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar size={16} className="text-teal-600" />
                    <span className="text-xs font-semibold uppercase text-gray-700 tracking-wide">Tanggal Catatan Dibuat</span>
                  </div>
                  <p className="text-sm font-medium text-teal-700">{formatDate(latestCatatan.created_at)}</p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
