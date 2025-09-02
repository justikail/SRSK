export const formatCondition = (code: string) => {
  const descriptions: Record<string, string> = {
    "2": "Perubahan nama satker",
    "3": "Perubahan KPPN satker",
    "4": "Perubahan jenis satker",
    "5": "Perubahan kewenangan satker",
  };
  return descriptions[code] ?? "Pengajuan Satker Baru";
};
