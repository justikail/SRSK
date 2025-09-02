"use client";
import Link from "next/link";
import { sidebarMaps } from "@/helpers/sidebarMaps";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import React, { useState } from "react";
import Swal from "sweetalert2";

export default function SidebarNav({ role }: { role: string }) {
  const [loading, setLoading] = useState<boolean>(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/logout", {
        method: "POST",
      });
      if (response.ok) {
        Swal.fire({
          icon: "success",
          title: "Logout Berhasil",
          text: "Anda akan diarahkan ke halaman login.",
          timer: 2000,
          showConfirmButton: false,
        });

        setTimeout(() => {
          router.push("/");
        }, 2000);
      }
    } catch (error) {
      console.error("Terjadi error saat logout: ", error);
      Swal.fire({
        icon: "error",
        title: "Logout Gagal",
        text: "Terjadi kesalahan sistem saat logout.",
      });
      setLoading(false);
    }
  };

  return (
    <nav className="flex flex-col gap-3">
      {sidebarMaps
        .filter((item) => !item.roles || item.roles.includes(role))
        .map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={`px-4 py-2 rounded-lg flex items-center gap-3 font-medium transition-colors ${pathname === item.href ? "bg-yellow-300 text-[#155263]" : "bg-gray-100 hover:bg-gray-200 text-[#155263]"}`}
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </Link>
        ))}

      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        className={`${loading ? "bg-slate-500 cursor-wait" : "bg-red-500 cursor-pointer  hover:bg-red-700"} px-4 py-2 rounded-lg flex items-center gap-3 font-medium text-white transition-colors mt-6`}
      >
        <LogOut className="w-5 h-5" />
        Keluar
      </button>
    </nav>
  );
}
