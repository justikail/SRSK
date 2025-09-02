export const isEditable = (field: string, condition: string) =>
  (condition === "2" && field === "nmsatker") || (condition === "3" && field === "kdkppn") || (condition === "4" && field === "kdjnssat") || (condition === "5" && field === "kddekon");

export const getChangeTypeText = (condition: string) => {
  const types = {
    "1": "Pengajuan Satker Baru",
    "2": "Perubahan Nama Satker",
    "3": "Perubahan KPPN",
    "4": "Perubahan Jenis Satker",
    "5": "Perubahan Kewenangan",
  };
  return types[condition as keyof typeof types] || "Perubahan Data";
};
