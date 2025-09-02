export const formatStatAjuan = (statusajuan: string) => {
  switch (statusajuan) {
    case "Disetujui":
      return "bg-green-100 text-green-600";
    case "Ditolak":
      return "bg-red-100 text-red-600";
    default:
      return "bg-yellow-100 text-yellow-600";
  }
};
