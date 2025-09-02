import Swal from "sweetalert2";
import type { SingleValue } from "react-select";
import type { FormData, OptionType } from "@/types";
import { useRouter } from "next/navigation";
import DocumentInfo from "@/components/ui/DocumentInfo";
import { getRequiredDocuments } from "@/helpers/getRequiredDocuments";
import { FormFields } from "@/app/(protected)/(kl)/pengajuan-satker/components/FormFields";
import FileUpload from "@/components/ui/FileUpload";
import { useFormSatker } from "@/hooks/useFormSatker";

export default function FormSatkerBaru({ myDept, myUnit }: { myDept: string; myUnit: string }) {
  const router = useRouter();
  const { formData, setFormData, dropdownData, setDropdownData, loading, setLoading, uploadedFiles, setUploadedFiles, handleFileSelect, isFormValid } = useFormSatker(myDept, myUnit);
  const requiredDocuments = getRequiredDocuments("1");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSelectChange = (field: keyof FormData, selected: SingleValue<OptionType>) => {
    const value = selected?.value ?? "";
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (field === "kdlokasi") {
      setFormData((prev) => ({ ...prev, kdkabkota: "", kdkppn: "" }));
    }
    if (field === "kddept") {
      setFormData((prev) => ({ ...prev, kdunit: "" }));
    }
  };

  const removeFile = (fileId: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (uploadedFiles.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "Dokumen Diperlukan",
        text: "Mohon upload dokumen pendukung yang diperlukan sebelum mengirim pengajuan.",
        confirmButtonColor: "#155263",
      });
      return;
    }

    const missingDocuments = [];
    for (let i = 0; i < requiredDocuments.length; i++) {
      const hasDocument = uploadedFiles.some((file) => file.documentIndex === i && file.status === "success");
      if (!hasDocument) {
        missingDocuments.push(requiredDocuments[i]);
      }
    }

    if (missingDocuments.length > 0) {
      Swal.fire({
        icon: "warning",
        title: "Dokumen Belum Lengkap",
        html: `<div className="text-start">Dokumen berikut masih perlu diupload:<br/><br/>${missingDocuments.map((doc, i) => `${i + 1}. ${doc}`).join("<br/>")}</div>`,
        confirmButtonColor: "#155263",
      });
      return;
    }

    const uploadingFiles = uploadedFiles.filter((file) => file.status === "uploading");
    if (uploadingFiles.length > 0) {
      Swal.fire({
        icon: "warning",
        title: "Upload Belum Selesai",
        text: "Mohon tunggu hingga semua file selesai diupload.",
        confirmButtonColor: "#155263",
      });
      return;
    }

    const failedFiles = uploadedFiles.filter((file) => file.status === "error");
    if (failedFiles.length > 0) {
      Swal.fire({
        icon: "warning",
        title: "Ada File yang Gagal Diupload",
        text: "Mohon hapus file yang gagal dan upload ulang, atau hapus file tersebut jika tidak diperlukan.",
        confirmButtonColor: "#155263",
      });
      return;
    }

    const successfulFiles = uploadedFiles.filter((file) => file.status === "success" && file.path);
    if (successfulFiles.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "Tidak Ada File yang Berhasil Diupload",
        text: "Mohon pastikan minimal satu file berhasil diupload.",
        confirmButtonColor: "#155263",
      });
      return;
    }

    const confirmation = await Swal.fire({
      title: "Konfirmasi Pengajuan",
      icon: "question",
      text: "Apakah kamu yakin data yang dimasukan sudah benar?",
      showCancelButton: true,
      confirmButtonText: "Kirim!",
      cancelButtonText: "Batal",
      confirmButtonColor: "#155263",
      cancelButtonColor: "#d33",
    });

    if (!confirmation.isConfirmed) return;

    try {
      setLoading(true);
      Swal.fire({
        title: "Mengirim Perubahan...",
        text: "Mohon tunggu sebentar.",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const filePaths = successfulFiles.map((file) => file.path);

      const formDataWithFiles = new FormData();
      formDataWithFiles.append("condition", "create");
      formDataWithFiles.append("data", JSON.stringify(formData));

      filePaths.forEach((filePath, index) => {
        formDataWithFiles.append(`files[${index}]`, filePath);
      });

      const response = await fetch("/api/pengajuan-satker", {
        method: "POST",
        body: formDataWithFiles,
      });

      const result = await response.json();
      if (!result.success) {
        Swal.fire({ icon: "error", title: "Gagal Mengirim", text: result?.message });
        return;
      }

      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: result.message,
        timer: 2000,
        showConfirmButton: false,
      });

      setFormData({
        nmsatker: "",
        kdlokasi: "",
        kdkabkota: "",
        kddept: "",
        kdunit: "",
        kdkppn: "",
        kddekon: "",
        kdjnssat: "",
        alamat: "",
      });
      setDropdownData((prev) => ({ ...prev, kabkota: [], kppn: [], unit: [] }));
      setUploadedFiles([]);
      router.push("/pengajuanku");
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Terjadi kesalahan tidak diketahui.";
      Swal.fire({ icon: "error", title: "Gagal Mengirim", text: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto mt-4">
      <div className="bg-gradient-to-r from-[#155263] to-[#1a6b7a] rounded-lg p-6 mb-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Pengajuan Satuan Kerja Baru</h1>
        <p className="text-[#b8e0e6]">Silakan lengkapi formulir di bawah ini untuk mengajukan pembentukan satuan kerja baru. Pastikan semua data terisi dengan benar dan dokumen pendukung telah diupload.</p>
      </div>
      <DocumentInfo condition={"1"} />

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-[#155263]">
        <FormFields formData={formData} dropdownData={dropdownData} loading={loading} onInputChange={handleInputChange} onSelectChange={handleSelectChange} />

        <FileUpload uploadedFiles={uploadedFiles} onFileSelect={handleFileSelect} onRemoveFile={removeFile} condition="1" />

        <div className="md:col-span-2 flex justify-end mt-6">
          <button
            type="submit"
            className={`${
              loading || !isFormValid ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:bg-[#124152] transform hover:scale-105"
            } bg-[#155263] text-white font-semibold px-8 py-3 rounded-lg shadow-lg transition-all duration-200`}
            disabled={loading || !isFormValid}
          >
            {loading ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                <span>Loading...</span>
              </div>
            ) : (
              "Kirim Pengajuan"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
