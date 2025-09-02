/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import dynamic from "next/dynamic";
import type { SingleValue } from "react-select";
import type { FormData, OptionType, DropdownData } from "@/types";
import { provOptions, kabkotaOptions, kppnOptions, dekonoptions, deptOptions, unitOptions, jnsSatOptions } from "@/helpers/selectOptions";

const Select = dynamic(() => import("react-select"), { ssr: false });

interface FormFieldsProps {
  formData: FormData;
  dropdownData: DropdownData;
  loading: boolean;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSelectChange: (field: keyof FormData, selected: SingleValue<OptionType>) => void;
}

const getSelectValue = (options: OptionType[], value: string): OptionType | null => options.find((opt) => opt.value === value) || null;

const selectStyles = {
  control: (base: any) => ({
    ...base,
    backgroundColor: "#E4F6F6",
    borderColor: "#ccc",
    borderRadius: "0.5rem",
  }),
};

export const FormFields: React.FC<FormFieldsProps> = ({ formData, dropdownData, loading, onInputChange, onSelectChange }) => (
  <>
    <div className="md:col-span-2">
      <label className="block font-medium mb-2">Nama Satker:</label>
      <input
        type="text"
        id="nmsatker"
        value={formData.nmsatker}
        placeholder="Masukan Nama Satker"
        onChange={onInputChange}
        className="mt-1 border border-gray-300 rounded-lg px-3 py-2 bg-[#E4F6F6] w-full focus:outline-none focus:ring-2 focus:ring-[#155263] focus:border-transparent"
        required
      />
    </div>

    <div>
      <label className="block font-medium mb-2">Provinsi:</label>
      <Select
        className="mt-1 text-sm"
        styles={selectStyles}
        options={provOptions(dropdownData.provinsi)}
        value={getSelectValue(provOptions(dropdownData.provinsi), formData.kdlokasi)}
        onChange={(opt) => onSelectChange("kdlokasi", opt as SingleValue<OptionType>)}
        isLoading={loading}
        placeholder="Pilih Provinsi..."
        required
      />
    </div>

    <div>
      <label className="block font-medium mb-2">Kota/Kabupaten:</label>
      <Select
        isLoading={loading}
        className="mt-1 text-sm"
        styles={selectStyles}
        options={kabkotaOptions(dropdownData.kabkota)}
        value={getSelectValue(kabkotaOptions(dropdownData.kabkota), formData.kdkabkota)}
        onChange={(opt) => onSelectChange("kdkabkota", opt as SingleValue<OptionType>)}
        isDisabled={!formData.kdlokasi || loading}
        placeholder="Pilih Provinsi dulu..."
        required
      />
    </div>

    <div>
      <label className="block font-medium mb-2">Departemen:</label>
      <Select
        className="mt-1 text-sm"
        styles={selectStyles}
        isLoading={loading}
        options={deptOptions(dropdownData.departemen)}
        value={getSelectValue(deptOptions(dropdownData.departemen), formData.kddept)}
        onChange={(opt) => onSelectChange("kddept", opt as SingleValue<OptionType>)}
        placeholder="Pilih Departemen..."
        isDisabled={true}
        required
      />
    </div>

    <div>
      <label className="block font-medium mb-2">Unit:</label>
      <Select
        className="mt-1 text-sm"
        styles={selectStyles}
        isLoading={loading}
        options={unitOptions(dropdownData.unit)}
        value={getSelectValue(unitOptions(dropdownData.unit), formData.kdunit)}
        onChange={(opt) => onSelectChange("kdunit", opt as SingleValue<OptionType>)}
        isDisabled={true}
        placeholder="Pilih Departemen dulu..."
        required
      />
    </div>

    <div>
      <label className="block font-medium mb-2">KPPN:</label>
      <Select
        isLoading={loading}
        className="mt-1 text-sm"
        styles={selectStyles}
        options={kppnOptions(dropdownData.kppn)}
        value={getSelectValue(kppnOptions(dropdownData.kppn), formData.kdkppn)}
        onChange={(opt) => onSelectChange("kdkppn", opt as SingleValue<OptionType>)}
        isDisabled={!formData.kdlokasi || loading}
        placeholder="Pilih Provinsi dulu..."
        required
      />
    </div>

    <div>
      <label className="block font-medium mb-2">Kewenangan:</label>
      <Select
        className="mt-1 text-sm"
        styles={selectStyles}
        options={dekonoptions(dropdownData.dekon)}
        value={getSelectValue(dekonoptions(dropdownData.dekon), formData.kddekon)}
        onChange={(opt) => onSelectChange("kddekon", opt as SingleValue<OptionType>)}
        isLoading={loading}
        placeholder="Pilih Kewenangan..."
        required
      />
    </div>

    <div className="md:col-span-2">
      <label className="block font-medium mb-2">Jenis Satker:</label>
      <Select
        className="mt-1 text-sm"
        styles={selectStyles}
        options={jnsSatOptions(dropdownData.jnsSatker)}
        value={getSelectValue(jnsSatOptions(dropdownData.jnsSatker), formData.kdjnssat)}
        onChange={(opt) => onSelectChange("kdjnssat", opt as SingleValue<OptionType>)}
        isLoading={loading}
        placeholder="Pilih Jenis Satker..."
        required
      />
    </div>

    <div className="md:col-span-2">
      <label className="block font-medium mb-2">Alamat:</label>
      <textarea
        rows={4}
        id="alamat"
        value={formData.alamat}
        onChange={onInputChange}
        className="mt-1 border border-gray-300 rounded-lg px-3 py-2 bg-[#E4F6F6] w-full resize-none focus:outline-none focus:ring-2 focus:ring-[#155263] focus:border-transparent"
        placeholder="Masukkan alamat lengkap satuan kerja..."
        required
      />
    </div>
  </>
);
