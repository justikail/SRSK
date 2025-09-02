import jwt from "jwt-simple";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export default async function ABIDLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth")?.value;

  if (!token) {
    redirect("/");
  }

  let tokenData;
  try {
    tokenData = jwt.decode(token, process.env.JWT_SECRET_KEY!);
  } catch (err) {
    console.warn("Token tidak dikenali:", err);
    redirect("/");
  }

  if (tokenData?.role !== "ABID") {
    redirect("/dashboard");
  }

  return children;
}
