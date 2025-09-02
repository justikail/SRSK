import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import jwt from "jwt-simple";
import type { UserData } from "@/types";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export default async function ProtectedLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient();
  const cookieStore = await cookies();
  const token = cookieStore.get("auth")?.value;

  if (!token) {
    redirect("/");
  }

  let userData: UserData;
  try {
    const userToken = jwt.decode(token, process.env.JWT_SECRET_KEY!);
    if (!userToken.id || !userToken.username || !userToken.role || !userToken.kddept || !userToken.kdunit) {
      redirect("/");
    }

    if (userToken.exp && Math.floor(Date.now() / 1000) > userToken.exp) {
      redirect("/");
    }

    const { data, error } = await supabase
      .from("t_user")
      .select(
        `
      id,
      username,
      role,
      kddept,
      kdunit,
      t_dept (
        nmdept
      ),
      t_unit (
        nmunit
      )
    `
      )
      .eq("id", userToken?.id)
      .single<UserData>();

    if (error || !data) {
      console.error("Error fetching user data:", error?.message);
      redirect("/");
    }
    userData = data;
  } catch (err) {
    console.warn("Token tidak dikenali:", err);
    redirect("/");
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar role={userData?.role} />
      <main className="flex-1 bg-[#E4F6F6] p-4">
        <Header userData={userData} />
        {children}
      </main>
    </div>
  );
}
