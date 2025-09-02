import type { FileUploadProps } from "@/types";
import { useRef } from "react";
import { formatFileSize, getFileIcon } from "@/utils/fileUtils";
import { getRequiredDocuments } from "@/helpers/getRequiredDocuments";

export default function FileUpload({ uploadedFiles, onFileSelect, onRemoveFile, condition }: FileUploadProps) {
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const requiredDocuments = getRequiredDocuments(condition);

  const getFileForDocument = (docIndex: number) => {
    return uploadedFiles.find((file) => file.documentIndex === docIndex);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, docIndex: number) => {
    if (e.target.files && e.target.files.length > 0) {
      const fileList = e.target.files;
      onFileSelect(fileList, docIndex);
    }
  };

  return (
    <div className="md:col-span-2">
      <label className="block font-medium mb-4 text-[#155263]">📋 Upload Dokumen Pendukung:</label>
      <p className="text-sm text-gray-600 mb-6">Silakan upload dokumen sesuai dengan requirement di bawah ini. Setiap dokumen wajib diupload dalam format PDF.</p>

      <div className="space-y-4">
        {requiredDocuments.map((docTitle, index) => {
          const uploadedFile = getFileForDocument(index);

          return (
            <div key={index} className="border rounded-lg p-4 bg-[#fafffe]">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h4 className="font-medium text-[#155263] mb-1">
                    {index + 1}. {docTitle}
                  </h4>
                  <p className="text-xs text-gray-500">Format: PDF • Maksimal 20MB</p>
                </div>
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${
                    uploadedFile?.status === "success"
                      ? "bg-green-100 text-green-700"
                      : uploadedFile?.status === "error"
                      ? "bg-red-100 text-red-700"
                      : uploadedFile?.status === "uploading"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {uploadedFile?.status === "success" ? "Uploaded" : uploadedFile?.status === "error" ? "Error" : uploadedFile?.status === "uploading" ? "Uploading..." : "Belum Upload"}
                </span>
              </div>

              <div className="flex items-center space-x-3">
                <input
                  ref={(el) => {
                    fileInputRefs.current[index] = el;
                  }}
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={(e) => handleFileSelect(e, index)}
                  className="hidden"
                  id={`file-input-${index}`}
                />

                <button
                  type="button"
                  onClick={() => fileInputRefs.current[index]?.click()}
                  className={`px-4 py-2 rounded-lg cursor-pointer font-medium transition-colors duration-200 ${
                    uploadedFile?.status === "success" ? "bg-gray-100 text-gray-600 hover:bg-gray-200" : "bg-[#155263] text-white hover:bg-[#124152]"
                  }`}
                >
                  {uploadedFile?.status === "success" ? "Ganti File" : "Pilih File"}
                </button>

                {uploadedFile && (
                  <button type="button" onClick={() => onRemoveFile(uploadedFile.id)} className="text-red-500 cursor-pointer hover:text-red-700 font-bold text-sm px-2 py-1" title="Hapus file">
                    Hapus
                  </button>
                )}
              </div>

              {uploadedFile && (
                <div className="mt-3 p-3 bg-white rounded border">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-xl">{getFileIcon(uploadedFile.type)}</span>
                      <div>
                        <p className="font-medium text-[#155263] text-sm">{uploadedFile.name}</p>
                        <p className="text-xs text-gray-500">{formatFileSize(uploadedFile.size)}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      {uploadedFile.status === "uploading" && (
                        <>
                          <div className="w-16 bg-gray-200 rounded-full h-2">
                            <div className="bg-[#155263] h-2 rounded-full transition-all duration-300" style={{ width: `${uploadedFile.progress}%` }}></div>
                          </div>
                          <span className="text-xs text-[#155263]">{uploadedFile.progress}%</span>
                        </>
                      )}

                      {uploadedFile.status === "success" && <span className="text-green-600 text-sm font-medium">✅ Berhasil</span>}

                      {uploadedFile.status === "error" && <span className="text-red-600 text-sm font-medium">❌ Gagal</span>}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 p-4 bg-[#f0fcfc] rounded-lg border">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-medium text-[#155263]">Status Upload</h4>
            <p className="text-sm text-gray-600">
              {uploadedFiles.filter((f) => f.status === "success").length} dari {requiredDocuments.length} dokumen berhasil diupload
            </p>
          </div>
          <div className="flex items-center space-x-2">
            {uploadedFiles.filter((f) => f.status === "success").length === requiredDocuments.length ? (
              <span className="text-green-600 font-medium">✅ Semua dokumen lengkap</span>
            ) : (
              <span className="text-orange-600 font-medium">⚠️ {requiredDocuments.length - uploadedFiles.filter((f) => f.status === "success").length} dokumen belum diupload</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
