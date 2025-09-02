import type { Satker, Kppn, JnsSatker, Dekon, Prov, Kabkota, Departemen, Unit } from "@/types";

export const nmSatkerOptions = (dataSatker: Satker[]) => {
  return dataSatker.map((item) => ({
    value: item.kdsatker,
    label: `(${item.kdsatker}) - ${item.nmsatker}`,
  }));
};

export const kppnOptions = (dataKppn: Kppn[]) => {
  return dataKppn.map((item) => ({
    value: item.kdkppn,
    label: `(${item.kdkppn}) - ${item.nmkppn}`,
  }));
};

export const jnsSatOptions = (dataJnsSat: JnsSatker[]) => {
  return dataJnsSat.map((item) => ({
    value: item.kdjnssat,
    label: `(${item.kdjnssat}) - ${item.nmjnssat}`,
  }));
};

export const dekonoptions = (dataDekon: Dekon[]) => {
  return dataDekon.map((item) => ({
    value: item.kddekon,
    label: `(${item.kddekon}) - ${item.nmdekon2}`,
  }));
};

export const provOptions = (dataProv: Prov[]) => {
  return dataProv.map((item) => ({
    value: item.kdlokasi,
    label: `(${item.kdlokasi}) - ${item.nmlokasi}`,
  }));
};

export const kabkotaOptions = (dataKabKota: Kabkota[]) => {
  return dataKabKota.map((item) => ({
    value: item.kdkabkota,
    label: `(${item.kdkabkota}) - ${item.nmkabkota}`,
  }));
};

export const deptOptions = (dataDept: Departemen[]) => {
  return dataDept.map((item) => ({
    value: item.kddept,
    label: `(${item.kddept}) - ${item.nmdept2}`,
  }));
};

export const unitOptions = (dataUnit: Unit[]) => {
  return dataUnit.map((item) => ({
    value: item.kdunit,
    label: `(${item.kdunit}) - ${item.nmunit}`,
  }));
};
