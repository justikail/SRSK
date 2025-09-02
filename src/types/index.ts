export interface LoginFormData {
  username: string;
  password: string;
}

export interface FileUploadProps {
  uploadedFiles: ServerFile[];
  onFileSelect: (files: FileList, documentIndex?: number) => void;
  onRemoveFile: (fileId: string) => void;
  condition: string;
}

export interface DocumentInfoProps {
  condition: string;
}

export interface UserData {
  id: string;
  username: string;
  role: string;
  kddept: string;
  kdunit: string;
  t_dept?: {
    nmdept: string;
  } | null;
  t_unit?: {
    nmunit: string;
  } | null;
}

export interface SupabaseUser {
  id: string;
  created_at: string;
  username: string;
  password: string;
  role: string;
  kddept: string;
  kdunit: string;
}

export interface CookieUser {
  id: string;
  username: string;
  role: string;
  kddept: string;
  kdunit: string;
  exp: number;
}

export interface PagingNumbersProps {
  totalPages: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  currentPage: number;
}

export interface SortingProps {
  itemsPerPage: number;
  setItemsPerPage: React.Dispatch<React.SetStateAction<10 | 25 | 50>>;
  sortOrder: string;
  setSortOrder: React.Dispatch<React.SetStateAction<"newest" | "oldest">>;
  searchTerm: string;
  setSearchTerm: React.Dispatch<React.SetStateAction<string>>;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
}

export type SatkerWithRelations = {
  kdsatker: string;
  kdinduk: string;
  nmsatker: string;
  kddept: string;
  kdunit: string;
  kdlokasi: string;
  kdkabkota: string;
  kddekon: string;
  nomorsp: string;
  kdkppn: string;
  kdupdate: string;
  nodsupdate: string;
  tgdsupdate: string;
  userid: string;
  kdruh: string;
  kdunitawal: string;
  kdpusda: string;
  kdsatblu: string;
  kdstatblu: string;
  ambangbts: number;
  persenpkai: number;
  nosp_dipal: string;
  nosp_bantu: string;
  kdreceh: string;
  kdunit2: string;
  kdaktif: string;
  kdaktif2: string;
  updater: string;
  kdjnssat: string;
  jnssekolah: string;
  tglupdate: string;
  tgupdate: string;
  statsatker: boolean;
  statajuan: string;
  t_lokasi?: {
    nmlokasi: string;
  };
  t_kabkota?: {
    nmkabkota: string;
  };
};

export type SatkerInfo = {
  kdsatker: string;
  kdinduk: string;
  nmsatker: string;
  kddept: string;
  kdunit: string;
  kdlokasi: string;
  kdkabkota: string;
  kddekon: string;
  nomorsp: string;
  kdkppn: string;
  kdupdate: string;
  nodsupdate: string;
  tgdsupdate: string;
  userid: string;
  kdruh: string;
  kdunitawal: string;
  kdpusda: string;
  kdsatblu: string;
  kdstatblu: string;
  ambangbts: number;
  persenpkai: number;
  nosp_dipal: string;
  nosp_bantu: string;
  kdreceh: string;
  kdunit2: string;
  kdaktif: string;
  kdaktif2: string;
  updater: string;
  kdjnssat: string;
  jnssekolah: string;
  tglupdate: string;
  tgupdate: string;
  nama_provinsi: string;
  nama_kabupaten_kota: string;
  nama_dekon: string;
  tipe_kppn: string;
  nama_unit: string;
  nama_departemen: string;
  nama_kppn: string;
  alamat_kppn: string;
  nama_jenis_satker: string;
  statsatker: boolean;
  statajuan: string;
  alamat: string;
};

export interface LampiranModalProps {
  selectedPengajuan: number | null;
  closeModal: () => void;
  nmSatker: string | null;
  loading: boolean;
  attachmentFiles: AttachmentFile[];
  expandedFiles: Set<number>;
  toggleFileExpansion: (fileId: number) => void;
}

export interface CatatanModalProps {
  isOpen: boolean;
  onRequestClose: () => void;
  kdpngajuan: number | null;
};

export interface Satker {
  kdsatker: string;
  kdinduk: string;
  nmsatker: string;
  kddept: string;
  kdunit: string;
  kdlokasi: string;
  kdkabkota: string;
  kddekon: string;
  nomorsp: string;
  kdkppn: string;
  kdupdate: string;
  nodsupdate: string;
  tgdsupdate: string;
  userid: string;
  kdruh: string;
  kdunitawal: string;
  kdpusda: string;
  kdsatblu: string;
  kdstatblu: string;
  ambangbts: number;
  persenpkai: number;
  nosp_dipal: string;
  nosp_bantu: string;
  kdreceh: string;
  kdunit2: string;
  kdaktif: string;
  kdaktif2: string;
  updater: string;
  kdjnssat: string;
  jnssekolah: string;
  tglupdate: string;
  tgupdate: string;
}

export interface Pengajuan {
  kdpngajuan: number;
  kdsatker: string;
  kdinduk: string;
  nmsatker: string;
  kddept: string;
  pengusul: string;
  kdunit: string;
  kdlokasi: string;
  kdkabkota: string;
  kddekon: string;
  nomorsp: string;
  kdkppn: string;
  kdupdate: string;
  nodsupdate: string;
  tgdsupdate: string;
  userid: string;
  kdruh: string;
  kdunitawal: string;
  kdpusda: string;
  kdsatblu: string;
  kdstatblu: string;
  ambangbts: number;
  persenpkai: number;
  nosp_dipal: string;
  nosp_bantu: string;
  kdreceh: string;
  kdunit2: string;
  kdaktif: string;
  kdaktif2: string;
  updater: string;
  kdjnssat: string;
  jnssekolah: string;
  tglupdate: string;
  tgupdate: string;
  sttspngajuan: string;
  tipepngajuan: string;
}

export interface Catatan {
  kdcatatan: string;
  kdsatker: string;
  updater: string;
  created_at: string;
  catatan: string;
}

export interface Kppn {
  kdkppn: string;
  tipekppn: string;
  kdktua: string;
  kdkanwil: string;
  kddatidua: string;
  kdlokasi: string;
  nmkppn: string;
  almkppn: string;
  telkppn: string;
  kotakppn: string;
  kddefa: string;
  email: string;
  kdkcbi: string;
  kodepos: string;
  faxkppn: string;
  cek: string;
  kdupdate: string;
  updater: string;
  tglupdate: string;
}

export interface JnsSatker {
  kdjnssat: string;
  nmjnssat: string;
  kdupdate: string | null;
  updater: string | null;
  tglupdate: string | null;
}

export interface Dekon {
  kddekon: string;
  nmdekon: string;
  nmdekon2: string;
  kdupdate: string | null;
  updater: string | null;
  tglupdate: string;
}

export interface Prov {
  kdlokasi: string;
  nmlokasi: string;
  kdupdate: string | null;
  updater: string | null;
  tglupdate: string | null;
  email: string | null;
}

export interface Kabkota {
  kdlokasi: string;
  kdkabkota: string;
  nmkabkota: string;
  kdkppn: string | null;
  kdupdate: string | null;
  updater: string | null;
  tglupdate: string | null;
}

export interface Departemen {
  kddept: string;
  nmdept: string;
  kdkl: string | null;
  kdupload: string;
  kdstm: string | null;
  kdbatal: string;
  kdhapus: string;
  kdupdate: string | null;
  updater: string | null;
  tglupdate: string;
  email: string | null;
  tte_oid: string;
  aktif: boolean;
  nmdept2: string;
  kdabid: number;
}

export interface Unit {
  kddept: string;
  kdunit: string;
  nmunit: string;
  jabatan1: string | null;
  jabatan2: string | null;
  nip: string | null;
  nama: string | null;
  kdupdate: string | null;
  updater: string | null;
  tglupdate: string;
  email: string | null;
  kdupload: string;
  aktif: number;
}

export interface FormData {
  nmsatker: string;
  kdlokasi: string;
  kdkabkota: string;
  kddept: string;
  kdunit: string;
  kdkppn: string;
  kddekon: string;
  kdjnssat: string;
  alamat: string;
}

export interface DropdownData {
  provinsi: Prov[];
  kabkota: Kabkota[];
  kppn: Kppn[];
  departemen: Departemen[];
  unit: Unit[];
  dekon: Dekon[];
  jnsSatker: JnsSatker[];
}

export interface SatkerFields {
  [key: string]: string | null;
}

export interface MainData {
  dataKppn: Kppn[];
  dataJnsSatker: JnsSatker[];
  dataDekon: Dekon[];
}

export interface FormPerubahanProps {
  dataSatker: Satker[];
  condition: string;
}

export interface OptionType {
  value: string;
  label: string;
}

export interface UploadedFile {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  uploadProgress: number;
}

export interface ServerFile {
  id: string;
  name: string;
  file: File;
  size: number;
  type: string;
  documentIndex: number | undefined;
  path: string;
  status: "uploading" | "success" | "error";
  progress: number;
}

export interface AttachmentFile {
  id: number;
  kdpngajuan: number;
  file_path: string;
  document_type: string;
}

export interface ReferenceData {
  dataKppn: Kppn[];
  dataJnsSatker: JnsSatker[];
  dataDekon: Dekon[];
}
