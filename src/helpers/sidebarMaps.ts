import { Home, FileSearch2, FileCheck2, CheckCheck, Send } from "lucide-react";

export const sidebarMaps = [
  { label: "Dashboard", icon: Home, href: "/dashboard" },
  { label: "Analisis Pengajuan", icon: FileSearch2, href: "/analisis-pengajuan", roles: ["ABID"] },
  { label: "Pengajuan Selesai", icon: FileCheck2, href: "/pengajuan-selesai", roles: ["KL", "ABID"] },
  { label: "Pengajuan Saya", icon: CheckCheck, href: "/pengajuanku", roles: ["KL"] },
  { label: "Pengajuan Satker", icon: Send, href: "/pengajuan-satker", roles: ["KL"] },
];
