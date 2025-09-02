import type { LampiranModalProps } from "@/types";

export default function LampiranModal({ closeModal, selectedPengajuan, nmSatker, loading, attachmentFiles, expandedFiles, toggleFileExpansion }: LampiranModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-[#155263]">
            Lampiran Pengajuan: {nmSatker} ({selectedPengajuan})
          </h2>
          <button onClick={closeModal} className="text-gray-500 cursor-pointer hover:text-gray-700 text-2xl font-bold">
            ×
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#155263]"></div>
              <span className="ml-2 text-gray-600">Memuat lampiran...</span>
            </div>
          ) : attachmentFiles.length > 0 ? (
            <div className="space-y-4">
              {attachmentFiles.map((file) => (
                <div key={file.id} className="border border-gray-200 rounded-lg">
                  <button onClick={() => toggleFileExpansion(file.id)} className="cursor-pointer w-full flex justify-between items-center p-4 text-left hover:bg-gray-50 transition-colors">
                    <div>
                      <h3 className="font-semibold text-[#155263]">{file.document_type}</h3>
                      <p className="text-sm text-gray-600">{file.file_path.split("/").pop()}</p>
                    </div>
                    <svg className={`w-5 h-5 text-gray-500 transition-transform ${expandedFiles.has(file.id) ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {expandedFiles.has(file.id) && (
                    <div className="border-t border-gray-200 p-4">
                      <div className="bg-gray-50 rounded-lg p-2">
                        <iframe src={file.file_path.split("/public/")[1]} className="w-full h-96 border-0 rounded" title={`${file.document_type} - ${file.file_path}`} />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">Tidak ada lampiran yang ditemukan.</div>
          )}
        </div>
      </div>
    </div>
  );
}
