import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createJWTToken } from "@/utils/authUtils";

export async function POST(request: NextRequest) {
  if (request.method !== "POST") {
    return NextResponse.json({ success: false, message: "Method not allowed" }, { status: 405 });
  }

  const { username, password } = await request.json();
  const supabase = await createClient();

  if (!username || !password) {
    return NextResponse.json(
      {
        success: false,
        message: "Username atau password tidak boleh kosong",
      },
      { status: 400 }
    );
  }

  try {
    const { data: user, error } = await supabase.from("t_user").select("*").eq("username", username).eq("password", password).single();

    if (error || !user) {
      return NextResponse.json(
        {
          success: false,
          message: "Username atau password salah",
        },
        { status: 401 }
      );
    }

    const token = createJWTToken(
      {
        id: user.id,
        username: user.username,
        role: user.role,
        kddept: user.kddept,
        kdunit: user.kdunit,
      },
      24
    );

    const response = NextResponse.json({ success: true, message: "Login berhasil" }, { status: 200 });

    response.cookies.set("auth", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 24 * 60 * 60,
    });

    return response;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      {
        success: false,
        message: "Terjadi kesalahan server",
      },
      { status: 500 }
    );
  }
}
