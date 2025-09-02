import type { FormData, DropdownData, ServerFile } from "@/types";
import { useState, useEffect, useMemo } from "react";
import { validateFile } from "@/utils/fileUtils";
import Swal from "sweetalert2";

export const useFormSatker = (myDept: string, myUnit: string) => {
  const [formData, setFormData] = useState<FormData>({
    nmsatker: "",
    kdlokasi: "",
    kdkabkota: "",
    kddept: myDept,
    kdunit: myUnit,
    kdkppn: "",
    kddekon: "",
    kdjnssat: "",
    alamat: "",
  });

  const [dropdownData, setDropdownData] = useState<DropdownData>({
    provinsi: [],
    kabkota: [],
    kppn: [],
    departemen: [],
    unit: [],
    dekon: [],
    jnsSatker: [],
  });

  const [loading, setLoading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<ServerFile[]>([]);

  useEffect(() => {
    const fetchInitialData = async () => {
      setLoading(true);
      try {
        const [provRes, dekonRes, deptRes, jnsSatkerRes] = await Promise.all([fetch("/api/get-prov"), fetch("/api/get-dekon"), fetch("/api/get-departemen"), fetch("/api/get-jnssatker")]);
        const [provinsi, dekon, departemen, jnsSatker] = await Promise.all([provRes.json(), dekonRes.json(), deptRes.json(), jnsSatkerRes.json()]);
        setDropdownData((prev) => ({
          ...prev,
          provinsi: provinsi.data || [],
          dekon: dekon.data || [],
          departemen: departemen.data || [],
          jnsSatker: jnsSatker.data || [],
        }));
      } catch (error) {
        console.error("Gagal mengambil data awal:", error);
        Swal.fire("Error", "Gagal memuat data referensi awal.", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (!formData.kdlokasi) return;
    const fetchProvinsiDependents = async () => {
      setLoading(true);
      try {
        const [kabkotaRes, kppnRes] = await Promise.all([fetch(`/api/get-kabkota?prov=${formData.kdlokasi}`), fetch(`/api/get-kppn?prov=${formData.kdlokasi}`)]);
        const [kabkota, kppn] = await Promise.all([kabkotaRes.json(), kppnRes.json()]);
        setDropdownData((prev) => ({ ...prev, kabkota: kabkota.data || [], kppn: kppn.data || [] }));
      } catch (error) {
        console.error("Gagal mengambil data Kota/KPPN:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProvinsiDependents();
  }, [formData.kdlokasi]);

  useEffect(() => {
    if (!formData.kddept) return;
    const fetchUnit = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/get-unit?dept=${formData.kddept}`);
        const unitData = await response.json();
        setDropdownData((prev) => ({ ...prev, unit: unitData.data || [] }));
      } catch (error) {
        console.error("Gagal mengambil data Unit:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUnit();
  }, [formData.kddept]);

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

  const isFormValid = useMemo(() => {
    const allFieldsFilled = Object.values(formData).every((value) => typeof value === "string" && value.trim() !== "");
    return allFieldsFilled && uploadedFiles.length === 3;
  }, [formData, uploadedFiles]);

  return {
    formData,
    setFormData,
    dropdownData,
    setDropdownData,
    loading,
    setLoading,
    uploadedFiles,
    setUploadedFiles,
    handleFileSelect,
    isFormValid,
  };
};
