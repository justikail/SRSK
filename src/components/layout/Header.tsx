import type { UserData } from "@/types";
import { numToRoman } from "@/helpers/numToRoman";
import Image from "next/image";
import React from "react";

export default function Header({ userData }: { userData: UserData }) {
  return (
    <div className="bg-[#57ACC5] rounded-lg px-6 py-4 flex justify-between items-center">
      <div className="bg-[#155263] rounded-[24px] px-4 py-2 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full overflow-hidden border border-white">
          <Image src="/asset/avatar.svg" alt="avatar" width={40} height={40} className="object-cover w-full h-full" />
        </div>
        <div className="text-white leading-tight">
          <p className="font-semibold">{userData?.username}</p>
          <p className="text-sm">Eselon {numToRoman(userData?.kdunit)}</p>
        </div>
      </div>

      <div className="flex items-center gap-x-3">
        <h2 className="text-xl font-bold text-[#27332D]">{userData?.role}</h2>
        <div className="flex flex-col leading-tight">
          <p className="text-sm font-medium text-[#155263]">{userData?.t_dept?.nmdept}</p>
          <p className="text-sm font-medium text-white">{userData?.t_unit?.nmunit}</p>
        </div>
      </div>
    </div>
  );
}
