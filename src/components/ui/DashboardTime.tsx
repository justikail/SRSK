"use client";
import { useState, useEffect } from "react";

export default function DashboardTime() {
  const [tanggal, setTanggal] = useState("");

  useEffect(() => {
    const now = new Date().toLocaleString("id-ID", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    setTanggal(now);
  }, []);

  return <p className="text-sm text-gray-500">{tanggal || "Memuat waktu..."}</p>;
}
