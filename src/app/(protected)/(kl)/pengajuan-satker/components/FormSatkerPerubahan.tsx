/* eslint-disable @typescript-eslint/no-explicit-any */
import type { SatkerInfo, Kppn, Satker, JnsSatker, Dekon, SatkerFields, ServerFile } from "@/types";
import { dekonoptions, jnsSatOptions, kppnOptions, nmSatkerOptions } from "@/helpers/selectOptions";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { isEditable, getChangeTypeText } from "@/helpers/perubahanHelpers";
import { validateFile } from "@/utils/fileUtils";
import { getRequiredDocuments } from "@/helpers/getRequiredDocuments";
import DocumentInfo from "@/components/ui/DocumentInfo";
import FileUpload from "@/components/ui/FileUpload";
import Select, { SingleValue } from "react-select";
import Swal from "sweetalert2";

interface OptionType {
  value: string;
  label: string;
}

const selectStyles = {
  control: (base: any) => ({
    ...base,
    backgroundColor: "#E4F6F6",
    borderColor: "#ccc",
    borderRadius: "0.5rem",
  }),
};

export default function FormSatkerPerubahan({ dataSatker, condition }: { dataSatker: Satker[]; condition: string }) {
  const [changeData, setChangeData] = useState<SatkerFields>({});
  const [loading, setLoading] = useState(false);
  const [baseData, setBaseData] = useState<SatkerInfo | null>(null);
  const [selectedSatker, setSelectedSatker] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<ServerFile[]>([]);
  const [mainData, setMainData] = useState<{
    dataKppn: Kppn[];
    dataJnsSatker: JnsSatker[];
    dataDekon: Dekon[];
  }>({
    dataKppn: [],
    dataJnsSatker: [],
    dataDekon: [],
  });
  const router = useRouter();
  const requiredDocuments = getRequiredDocuments(condition);

  useEffect(() => {
    const fetchReferenceData = async () => {
      setLoading(true);
      const getJenisSatker = fetch("/api/get-jnssatker");
      const getDekon = fetch("/api/get-dekon");
      const getKppn = condition !== "3" ? fetch("/api/get-kppn") : Promise.resolve(null);
      try {
        const [jnsSatkerRes, dekonRes, kppnRes] = await Promise.all([getJenisSatker, getDekon, getKppn]);

        if ((kppnRes && !kppnRes.ok) || !jnsSatkerRes.ok || !dekonRes.ok) {
          throw new Error("Gagal mengambil data referensi");
        }

        const jnsSatkerData = await jnsSatkerRes.json();
        const dekonData = await dekonRes.json();
        const kppnData = kppnRes ? await kppnRes.json() : { data: [] };
        setMainData({
          dataKppn: kppnData.data || [],
          dataJnsSatker: jnsSatkerData.data || [],
          dataDekon: dekonData.data || [],
        });
      } catch (error) {
        console.error("Gagal fetching data referensi:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchReferenceData();
    setChangeData({});
  }, [condition]);

  useEffect(() => {
    if (condition !== "3" || !baseData?.kdlokasi) return;
    const fetchKppnByProv = async (kdprov: string) => {
      setLoading(true);
      try {
        const response = await fetch(`/api/get-kppn?prov=${kdprov}`);
        if (!response.ok) throw new Error("Gagal mengambil data KPPN provinsi");

        const kppnData = await response.json();
        setMainData((prev) => ({ ...prev, dataKppn: kppnData.data || [] }));
      } catch (error) {
        console.error("Gagal fetching KPPN by prov:", error);
        setMainData((prev) => ({ ...prev, dataKppn: [] }));
      } finally {
        setLoading(false);
      }
    };

    fetchKppnByProv(baseData.kdlokasi);
  }, [baseData, condition]);

  useEffect(() => {
    const getSatkerInfo = async (kode: string) => {
      if (!kode) return;
      setLoading(true);
      try {
        setBaseData(null);
        const response = await fetch(`/api/satker-info?kdsatker=${kode}`);
        const data = await response.json();
        setBaseData(data.data);
        setChangeData({});
      } catch (error) {
        console.error("Gagal fetch data satker:", error);
      } finally {
        setLoading(false);
      }
    };

    getSatkerInfo(selectedSatker);
  }, [selectedSatker]);

  const handleSubmit = async (e: React.FormEvent<HTMLElement>) => {
    e.preventDefault();
    if (!selectedSatker) {
      return Swal.fire({
        icon: "warning",
        title: "Perhatian",
        text: "Pilih Satker terlebih dahulu!",
        timer: 2000,
      });
    }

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

    if (Object.keys(changeData).length !== 1) {
      return Swal.fire({
        icon: "warning",
        title: "Perhatian",
        text: "Apa yang kamu lakukan?",
        timer: 2000,
      });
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
      formDataWithFiles.append("condition", "update");
      formDataWithFiles.append("updateCondition", condition);
      formDataWithFiles.append("kdsatker", selectedSatker);
      formDataWithFiles.append("changeData", JSON.stringify(changeData));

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

      setChangeData({});
      setBaseData(null);
      setUploadedFiles([]);
      setSelectedSatker("");
      router.push("/pengajuanku");
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Terjadi kesalahan tidak diketahui.";
      Swal.fire({ icon: "error", title: "Gagal Mengirim", text: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (files: FileList, documentIndex?: number) => {
    Array.from(files).forEach((file) => {
      const validation = validateFile(file);
      if (!validation.valid) {
        Swal.fire("Error", validation.error!, "error");
        return;
      }

      if (documentIndex !== undefined) {
        setUploadedFiles((prev) => prev.filter((f) => f.documentIndex !== documentIndex));
      }

      const newFile: ServerFile = {
        id: `${Date.now()}-${file.name}`,
        file,
        name: file.name,
        path: "",
        status: "uploading",
        size: file.size,
        type: file.type,
        progress: 0,
        documentIndex,
      };

      setUploadedFiles((prev) => [...prev, newFile]);

      const formData = new FormData();
      formData.append("file", file);
      if (documentIndex !== undefined) {
        formData.append("documentIndex", documentIndex.toString());
      }

      const xhr = new XMLHttpRequest();

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percentComplete = Math.round((event.loaded / event.total) * 100);
          setUploadedFiles((prev) => prev.map((f) => (f.id === newFile.id ? { ...f, progress: percentComplete } : f)));
        }
      };

      xhr.onload = () => {
        if (xhr.status === 200) {
          const result = JSON.parse(xhr.responseText);
          if (result.success) {
            setUploadedFiles((prev) => prev.map((f) => (f.id === newFile.id ? { ...f, path: result.data.path, name: result.data.name, status: "success", progress: 100 } : f)));
          } else {
            setUploadedFiles((prev) => prev.map((f) => (f.id === newFile.id ? { ...f, status: "error", progress: 0 } : f)));
            Swal.fire("Error", result.message || "Upload Gagal, Silakan coba lagi", "error");
          }
        } else {
          setUploadedFiles((prev) => prev.map((f) => (f.id === newFile.id ? { ...f, status: "error", progress: 0 } : f)));
          Swal.fire("Error", "Terjadi kesalahan tidak terduga", "error");
        }
      };

      xhr.onerror = () => {
        setUploadedFiles((prev) => prev.map((f) => (f.id === newFile.id ? { ...f, status: "error", progress: 0 } : f)));
        Swal.fire("Upload Gagal", `Terjadi kesalahan jaringan saat mengupload ${file.name}.`, "error");
      };

      xhr.open("POST", "/api/upload-file", true);
      xhr.send(formData);
    });
  };

  const removeFile = (fileId: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  return (
    <div className="max-w-6xl mx-auto mt-4">
      <div className="bg-gradient-to-r from-[#155263] to-[#1a6b7a] rounded-lg p-6 mb-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Pengajuan {getChangeTypeText(condition)}</h1>
        <p className="text-[#b8e0e6]">Silakan lengkapi formulir di bawah ini untuk mengajukan perubahan data satuan kerja. Pastikan semua data terisi dengan benar dan dokumen pendukung telah diupload.</p>
      </div>
      <DocumentInfo condition={condition} />

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-[#155263]">
        <div className="md:col-span-2">
          <label className="block font-medium mb-2">Pilih Satker:</label>
          <Select
            options={nmSatkerOptions(dataSatker)}
            value={nmSatkerOptions(dataSatker).find((opt) => opt.value === selectedSatker)}
            onChange={(selected: SingleValue<OptionType>) => setSelectedSatker(selected?.value || "")}
            placeholder="Cari dan pilih Satker..."
            className="mt-1 text-sm"
            isLoading={loading}
            styles={selectStyles}
          />
        </div>
        {selectedSatker && (
          <>
            <div className="md:col-span-2">
              <label className="block font-medium mb-2">Nama Satker:</label>
              <input type="text" id="nmsatker" disabled readOnly value={baseData?.nmsatker ?? "Memuat data..."} className="mt-1 border rounded px-3 py-2 bg-[#E4F6F6] w-full" />
            </div>
            {isEditable("nmsatker", condition) && (
              <div className="md:col-span-2">
                <label className="block font-medium mb-2">Nama Satker Baru:</label>
                <input
                  type="text"
                  id="nmsatker"
                  value={changeData.nmsatker ?? ""}
                  placeholder="Masukkan Nama Satker Baru"
                  onChange={(e) =>
                    setChangeData((prev) => ({
                      ...prev,
                      nmsatker: e.target.value,
                    }))
                  }
                  className="mt-1 border rounded px-3 py-2 bg-[#E4F6F6] w-full"
                  disabled={loading}
                />
              </div>
            )}
            <div>
              <label className="block font-medium mb-2">Provinsi:</label>
              <input type="text" id="nmlokasi" value={baseData?.nama_provinsi || "Loading..."} className="mt-1 border rounded px-3 py-2 bg-[#E4F6F6] w-full" disabled />
            </div>
            <div>
              <label className="block font-medium mb-2">Kota:</label>
              <input type="text" id="nmkabkota" value={baseData?.nama_kabupaten_kota || "Loading..."} className="mt-1 border rounded px-3 py-2 bg-[#E4F6F6] w-full" disabled />
            </div>
            <div>
              <label className="block font-medium mb-2">KPPN:</label>
              <Select
                isLoading={loading}
                options={kppnOptions(mainData.dataKppn)}
                value={
                  changeData.kdkppn
                    ? {
                        value: changeData.kdkppn,
                        label: `(${changeData.kdkppn}) - ${mainData.dataKppn?.find((k) => k.kdkppn === changeData.kdkppn)?.nmkppn ?? "Loading..."}`,
                      }
                    : {
                        value: baseData?.kdkppn,
                        label: `(${baseData?.kdkppn ?? "??"}) - ${mainData.dataKppn?.find((k) => k.kdkppn === baseData?.kdkppn)?.nmkppn ?? "Loading..."}`,
                      }
                }
                onChange={(selected) =>
                  setChangeData((prev) => ({
                    ...prev,
                    kdkppn: (selected as OptionType)?.value,
                  }))
                }
                placeholder="Pilih KPPN..."
                className="mt-1 text-sm"
                styles={selectStyles}
                isDisabled={!isEditable("kdkppn", condition) || loading}
              />
            </div>
            <div>
              <label className="block font-medium mb-2">Kewenangan:</label>
              <Select
                isLoading={loading}
                options={dekonoptions(mainData.dataDekon)}
                value={
                  changeData.kddekon
                    ? {
                        value: changeData.kddekon,
                        label: `(${changeData.kddekon}) - ${mainData.dataDekon?.find((k) => k.kddekon === changeData.kddekon)?.nmdekon2 ?? "Loading..."}`,
                      }
                    : {
                        value: baseData?.kddekon,
                        label: `(${baseData?.kddekon ?? "??"}) - ${mainData.dataDekon?.find((k) => k.kddekon === baseData?.kddekon)?.nmdekon2 ?? "Loading..."}`,
                      }
                }
                onChange={(selected) =>
                  setChangeData((prev) => ({
                    ...prev,
                    kddekon: (selected as OptionType)?.value,
                  }))
                }
                placeholder="Pilih Kewenangan..."
                className="mt-1 text-sm"
                styles={selectStyles}
                isDisabled={!isEditable("kddekon", condition) || loading}
              />
            </div>
            <div>
              <label className="block font-medium mb-2">Departemen:</label>
              <input
                id="kddept"
                type="text"
                value={baseData?.kddept && baseData?.nama_departemen ? `(${baseData?.kddept}) ${baseData?.nama_departemen}` : "Loading..."}
                className="mt-1 border rounded px-3 py-2 bg-[#E4F6F6] w-full"
                disabled
              />
            </div>
            <div>
              <label className="block font-medium mb-2">Unit:</label>
              <input id="kdunit" type="text" value={baseData?.kdunit && baseData?.nama_unit ? `(${baseData?.kdunit}) ${baseData?.nama_unit}` : "Loading..."} className="mt-1 border rounded px-3 py-2 bg-[#E4F6F6] w-full" disabled />
            </div>
            <div className="md:col-span-2">
              <label className="block font-medium mb-2">Jenis Satker:</label>
              <Select
                isLoading={loading}
                options={jnsSatOptions(mainData.dataJnsSatker)}
                value={
                  changeData.kdjnssat
                    ? {
                        value: changeData.kdjnssat,
                        label: `(${changeData.kdjnssat}) - ${mainData.dataJnsSatker?.find((k) => k.kdjnssat === changeData.kdjnssat)?.nmjnssat ?? "Loading..."}`,
                      }
                    : {
                        value: baseData?.kdjnssat,
                        label: `(${baseData?.kdjnssat ?? "??"}) - ${mainData.dataJnsSatker?.find((k) => k.kdjnssat === baseData?.kdjnssat)?.nmjnssat ?? "Loading..."}`,
                      }
                }
                onChange={(selected) =>
                  setChangeData((prev) => ({
                    ...prev,
                    kdjnssat: (selected as OptionType)?.value,
                  }))
                }
                placeholder="Pilih Jenis Satker..."
                className="mt-1 text-sm"
                styles={selectStyles}
                isDisabled={!isEditable("kdjnssat", condition) || loading}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block font-medium mb-2">Alamat:</label>
              <textarea rows={5} id="alamat" value={baseData?.alamat || "Loading..."} className="mt-1 border rounded px-3 py-2 bg-[#E4F6F6] w-full resize-none" disabled />
            </div>
            <FileUpload uploadedFiles={uploadedFiles} onFileSelect={handleFileSelect} onRemoveFile={removeFile} condition={condition} />
            <div className="md:col-span-2 flex justify-end mt-6">
              <button
                type="submit"
                className={`${loading ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:bg-[#124152] transform hover:scale-105"} bg-[#155263] text-white font-semibold px-8 py-3 rounded-lg shadow-lg transition-all duration-200`}
                disabled={loading}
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
          </>
        )}
      </form>
    </div>
  );
}
