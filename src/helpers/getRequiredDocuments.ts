export const getRequiredDocuments = (condition: string) => {
  const baseDocuments = ["Surat Permohonan dari Kepala Unit/Eselon I"];

  const specificDocs = {
    "1": ["Surat Persetujuan Menpan", "Surat Peraturan Menteri Mengenai SoTK (Struktur Organisasi dan Tata Kerja)"],
    "2": ["Naskah Dinas Mengenai Perubahan Data", "Berita Acara Rapat"],
    "3": ["Naskah Dinas Mengenai Perubahan Data", "Berita Acara Rapat"],
    "4": ["Naskah Dinas Mengenai Perubahan Data", "Berita Acara Rapat"],
    "5": ["Naskah Dinas Mengenai Perubahan Data", "Berita Acara Rapat"],
  };

  return [...baseDocuments, ...(specificDocs[condition as keyof typeof specificDocs] || [])];
};
