export interface RiwayatMutasi {
  tanggal: string;
  dari: string;
  ke: string;
  keterangan: string;
}

export interface Pejabat {
  id: string;
  nama: string;
  jabatan: string;
  nip: string;
  golongan: string;
  noHP: string;
  status: 'aktif' | 'nonaktif' | 'pensiun' | 'mpp';
  inisial: string;
  riwayatJabatan: RiwayatMutasi[];
  tagKategori?: 'Pimpinan Utama' | 'OPD/Eselon II' | 'Lainnya'; // Unified Category Tag
}

export interface Document {
  id: string;
  name: string;
  type: 'Rundown' | 'Sambutan' | 'Lampiran' | 'Notulensi' | 'Foto Bukti' | 'SOP' | 'Regulasi';
  size: string;
  uploadedAt: string;
}

export interface ChatMessage {
  id: string;
  senderName: string;
  senderRole: 'Protokoler' | 'Pimpinan' | 'Ajudan' | 'Sistem';
  message: string;
  timestamp: string;
}

export type StatusKehadiran = 'Hadir' | 'OTW' | 'Tunda' | 'Batal' | 'Diwakilkan' | 'Menunggu';

export interface DelegasiDetail {
  namaDelegasi: string;
  jabatanDelegasi: string;
  noHPDelegasi: string;
  digantiNama: string;
  alasan?: string;
}

export interface NotulensiHasil {
  isi: string;
  fileUrl?: string; // pdf or image simulation
  fileName?: string;
  uploadedAt?: string;
  dikoordinasiOleh: string;
}

export interface Agenda {
  id: string;
  judul: string;
  tanggal: string; // YYYY-MM-DD
  jam: string; // HH:MM
  kategori: string;
  tempat: string;
  koordinat: string;
  dresscode: string;
  deskripsi: string;
  prioritas: 'Tinggi' | 'Sedang' | 'Rendah';
  pesertaIds: string[]; // List of Pejabat IDs
  status: 'Akan Datang' | 'Berlangsung' | 'Selesai' | 'Dibatalkan';
  kehadiran: Record<string, StatusKehadiran>; // Pejabat ID -> Status
  dokumenIds: string[]; // List of Document IDs
  chat: ChatMessage[];
  estimasiPeserta?: number;
  delegasi?: Record<string, DelegasiDetail>; // Pejabat ID -> Delegation details
  notulensi?: NotulensiHasil;
  pic?: string;
  undangan?: string;
  crew?: string;
}
