export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

export const getFileIcon = (type: string) => {
  if (type.includes("pdf")) return "📄";
  return "📁";
};

export const validateFile = (file: File) => {
  const allowedTypes = ["application/pdf"];
  const maxSize = 20 * 1024 * 1024;

  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: `File ${file.name} tidak didukung. Hanya file PDF yang diperbolehkan.` };
  }

  if (file.size > maxSize) {
    return { valid: false, error: `File ${file.name} terlalu besar. Maksimal 5MB per file.` };
  }

  return { valid: true, error: null };
};
