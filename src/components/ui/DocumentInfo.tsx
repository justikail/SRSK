import type { DocumentInfoProps } from "@/types";
import { getChangeTypeText } from "@/helpers/perubahanHelpers";
import { getRequiredDocuments } from "@/helpers/getRequiredDocuments";

export default function DocumentInfo({ condition }: DocumentInfoProps) {
  return (
    <div className="bg-[#f0fcfc] border-l-4 border-[#155263] p-4 mb-6 rounded-r-lg">
      <h3 className="font-semibold text-[#155263] mb-2">📋 Persyaratan Dokumen - {getChangeTypeText(condition)}</h3>
      <p className="text-sm text-[#155263] mb-3">Untuk kelengkapan pengajuan, mohon siapkan dokumen-dokumen berikut:</p>
      <ul className="text-sm text-[#155263] space-y-1">
        {getRequiredDocuments(condition).map((doc, index) => (
          <li key={index} className="flex items-start">
            <span className="text-[#155263] mr-2">•</span>
            <span>{doc}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 p-3 bg-[#e1f5f5] rounded">
        <p className="text-xs text-[#0d3d47]">
          <strong>Catatan:</strong> Hanya file PDF yang diperbolehkan. Maksimal ukuran file 20MB per dokumen.
        </p>
      </div>
    </div>
  );
}
