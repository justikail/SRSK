import Image from "next/image";
import LoginForm from "@/components/ui/form/LoginForm";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { isTokenValid } from "@/utils/authUtils";

export default async function LoginPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth")?.value;

  if (isTokenValid(token)) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen">
      <div className="w-1/2 bg-white flex flex-col justify-center items-center p-10 relative">
        <div className="absolute top-1 left-1 w-[300px] h-[118px]">
          <Image src="/asset/Kemenkeu.svg" alt="Logo" fill className="object-contain" sizes="100px" />
        </div>

        <div className="flex flex-col items-center">
          <h1 className="text-[35px] font-semibold mt-4 text-center text-[#155263] font-inter">
            Sistem Rekomendasi
            <br />
            Satker Kemenkeu
          </h1>

          <Image src="/asset/home-3.png" alt="Hero" width={300} height={300} className="mt-8" />
        </div>
      </div>

      <div className="w-1/2 bg-[#e0f7fa] flex flex-col justify-center px-16">
        <h2 className="text-2xl font-semibold mb-6 text-gray-800">
          Login Here <span className="ml-2">👋😉</span>
        </h2>

        <LoginForm />
      </div>
    </div>
  );
}
