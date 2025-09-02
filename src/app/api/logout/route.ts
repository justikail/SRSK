import { NextResponse, NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  if (request.method !== "POST") {
    return NextResponse.json({ success: false, message: "Method not allowed" }, { status: 405 });
  }

  const response = NextResponse.json({ success: true, message: "Logout berhasil" }, { status: 200 });

  response.cookies.delete("auth");
  response.headers.delete("X-User-Data")

  return response;
}
