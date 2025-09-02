"use client";
import type { LoginFormData } from "@/types";
import React, { useState } from "react";
import MD5 from "crypto-js/md5";
import Swal from "sweetalert2";

export default function LoginForm() {
  const [userData, setUserData] = useState<LoginFormData>({
    username: "",
    password: "",
  });
  const [loading, setLoading] = useState<boolean>(false);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const hashedPassword = MD5(userData.password).toString();
    const response = await fetch("/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username: userData.username, password: hashedPassword }),
    });

    if (response.ok) {
      Swal.fire({
        icon: "success",
        title: "Login Berhasil",
        text: "Anda akan diarahkan ke dashboard.",
        timer: 2000,
        showConfirmButton: false,
      });

      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 2000);
    } else {
      Swal.fire({
        icon: "error",
        title: "Login Gagal",
        text: "Username atau password salah.",
      });
      setLoading(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleLogin}>
      <div>
        <label className="text-sm font-medium text-gray-700">Username</label>
        <input
          type="text"
          onChange={(e) => setUserData({ ...userData, username: e.target.value })}
          value={userData.username}
          placeholder="Username here !!!"
          className="w-full p-2 rounded-lg border mt-1 focus:outline-none focus:ring focus:ring-blue-200"
        />
      </div>
      <div>
        <label className="text-sm font-medium text-gray-700">Password</label>
        <input
          type="password"
          onChange={(e) => setUserData({ ...userData, password: e.target.value })}
          value={userData.password}
          placeholder="Password here !!!"
          className="w-full p-2 rounded-lg border mt-1 focus:outline-none focus:ring focus:ring-blue-200"
        />
      </div>

      <button type="submit" disabled={loading} className={`w-full text-white py-2 rounded-lg transition ${loading ? "bg-slate-500 cursor-wait" : "bg-[#004d66] cursor-pointer hover:bg-[#003d52]"}`}>
        {loading ? "Loading..." : "Login"}
      </button>
    </form>
  );
}
