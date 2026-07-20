import React, { useState } from 'react';
import { 
  Shield, User, Lock, KeyRound, AlertCircle, ArrowLeft, Users, Crown, 
  Smartphone, Monitor, Calendar, Briefcase, Search, Download, BookOpen, 
  FileText, CheckCircle, MessageSquare, PhoneCall, Globe, Building, Check, 
  ExternalLink, X, Landmark, Send, MapPin 
} from 'lucide-react';

interface LoginScreenProps {
  onLoginSuccess: (role: 'Protokoler' | 'Pimpinan', username: string) => void;
}

interface SopDocument {
  id: string;
  judul: string;
  nomor: string;
  kategori: 'SOP' | 'Regulasi' | 'Rundown';
  deskripsi: string;
  instansi: string;
  tanggalRilis: string;
  langkahLangkah: string[];
}

interface RegencyCityCoordination {
  id: string;
  namaDaerah: string;
  jenis: 'Kabupaten' | 'Kota';
  namaPimpinan: string;
  jabatan: string;
  statusLink: 'Aktif' | 'Siaga' | 'Tertunda';
  noHPProtokol: string;
  agendaBersama: string;
  fotoLogo: string;
}

const bantenSopList: SopDocument[] = [
  {
    id: 'SOP-01',
    judul: 'SOP Tata Penerimaan Kunjungan Kerja Menteri / VVIP',
    nomor: 'SOP/ADPIM-001/2025',
    kategori: 'SOP',
    deskripsi: 'Prosedur standar penerimaan tamu kenegaraan tingkat Menteri, Duta Besar, dan Pejabat Tinggi Negara di lingkungan KP3B Provinsi Banten.',
    instansi: 'Biro Administrasi Pimpinan Banten',
    tanggalRilis: '10 Februari 2025',
    langkahLangkah: [
      'Penyampaian nota dinas konfirmasi kedatangan minimal H-3.',
      'Koordinasi penjemputan dengan protokol Bandara Soekarno-Hatta / batas wilayah.',
      'Penyiapan ruang transit VVIP di Gedung Pendopo atau Kejati.',
      'Pengaturan jabat tangan pertama dan tata urutan duduk sesuai kedudukan keprotokolan.',
      'Pemberian cinderamata khas Banten (plakat / kain tenun Baduy).'
    ]
  },
  {
    id: 'SOP-02',
    judul: 'UU Nomor 9 Tahun 2010 tentang Keprotokolan',
    nomor: 'UU No. 9/2010',
    kategori: 'Regulasi',
    deskripsi: 'Undang-Undang Republik Indonesia yang mengatur tata tempat, tata upacara, dan tata penghormatan bagi Pejabat Negara, Pejabat Pemerintahan, dan Tokoh Masyarakat Tertentu.',
    instansi: 'Pemerintah Pusat / Setneg RI',
    tanggalRilis: '24 Agustus 2010',
    langkahLangkah: [
      'Aturan Tata Tempat (Pasal 9-19): Menentukan siapa yang berhak duduk di barisan terdepan / paling utama.',
      'Aturan Tata Upacara (Pasal 20-27): Menentukan kelengkapan upacara bendera, lagu kebangsaan, dan tata pakaian.',
      'Aturan Tata Penghormatan (Pasal 28-30): Menentukan hak penghormatan premanen, jajaran kehormatan, dan pengawalan.'
    ]
  },
  {
    id: 'SOP-03',
    judul: 'SOP Sinkronisasi Jadwal Kepala Daerah Kabupaten/Kota se-Banten',
    nomor: 'SOP/ADPIM-004/2025',
    kategori: 'SOP',
    deskripsi: 'Mekanisme penyelarasan agenda kerja Gubernur Banten dengan agenda Bupati dan Walikota se-Banten untuk menghindari benturan waktu pada event makro.',
    instansi: 'Biro Administrasi Pimpinan Banten',
    tanggalRilis: '18 Maret 2025',
    langkahLangkah: [
      'Input kalender triwulan daerah dari masing-masing Protokol Kabupaten/Kota.',
      'Rekapitulasi berkala setiap akhir bulan oleh tim sinkronisasi Provinsi.',
      'Notifikasi peringatan jika terdapat jadwal kunjungan bersamaan di satu wilayah.',
      'Penerbitan surat edaran sinkronisasi agenda bersama.'
    ]
  },
  {
    id: 'SOP-04',
    judul: 'Panduan Teknis Penyelenggaraan Audiensi Pimpinan Provinsi',
    nomor: 'JUKNIS/ADPIM-002/2026',
    kategori: 'SOP',
    deskripsi: 'Petunjuk teknis pembatasan jumlah delegasi, alur pendaftaran audiensi, dan format penyusunan notulensi hasil audiensi pimpinan.',
    instansi: 'Bagian Protokol Banten',
    tanggalRilis: '05 Januari 2026',
    langkahLangkah: [
      'Pendaftaran audiensi melalui portal e-Protokol Provinsi.',
      'Verifikasi materi audiensi oleh asisten terkait.',
      'Pembatasan jumlah anggota rombongan maksimal 15 orang di ruang audiensi.',
      'Pencatatan langsung (real-time) notulensi hasil kesepakatan oleh staf Adpim.'
    ]
  },
  {
    id: 'SOP-05',
    judul: 'Rundown Makro Puncak Peringatan Hari Jadi Banten ke-26',
    nomor: 'RND/HB-26/2026',
    kategori: 'Rundown',
    deskripsi: 'Jadwal detail menit-demi-menit pelaksanaan Upacara Bendera, Rapat Paripurna Istimewa DPRD, dan Malam Ramah Tamah HUT Provinsi Banten.',
    instansi: 'Panitia Besar HUT Banten',
    tanggalRilis: '12 Juli 2026',
    langkahLangkah: [
      '07:00 - Pembacaan sejarah singkat Banten di Lapangan KP3B.',
      '07:30 - Upacara Bendera dipimpin Gubernur Banten.',
      '09:30 - Rapat Paripurna Istimewa di Gedung DPRD Provinsi Banten.',
      '19:30 - Malam resepsi ramah tamah bersama Bupati / Walikota se-Banten di Pendopo.'
    ]
  },

];

const regencyCityList: RegencyCityCoordination[] = [
  {
    id: 'REG-01',
    namaDaerah: 'Kabupaten Serang',
    jenis: 'Kabupaten',
    namaPimpinan: 'Hj. Ratu Tatu Chasanah, S.E., M.Ak.',
    jabatan: 'Bupati Serang',
    statusLink: 'Aktif',
    noHPProtokol: '+6281211112221',
    agendaBersama: 'Rapat Koordinasi Penanganan Banjir DAS Ciujung',
    fotoLogo: 'KS'
  },
  {
    id: 'REG-02',
    namaDaerah: 'Kabupaten Tangerang',
    jenis: 'Kabupaten',
    namaPimpinan: 'Dr. Andi Ony Prihartono, M.Si.',
    jabatan: 'Pj. Bupati Tangerang',
    statusLink: 'Aktif',
    noHPProtokol: '+6281211112222',
    agendaBersama: 'Sinkronisasi Event Makro HUT Banten & Tangerang Expo',
    fotoLogo: 'KT'
  },
  {
    id: 'REG-03',
    namaDaerah: 'Kabupaten Pandeglang',
    jenis: 'Kabupaten',
    namaPimpinan: 'Hj. Irna Narulita, S.E., M.M.',
    jabatan: 'Bupati Pandeglang',
    statusLink: 'Siaga',
    noHPProtokol: '+6281211112223',
    agendaBersama: 'Koordinasi Kunjungan Kerja Gubernur Ke Kawasan KEK Tanjung Lesung',
    fotoLogo: 'KP'
  },
  {
    id: 'REG-04',
    namaDaerah: 'Kabupaten Lebak',
    jenis: 'Kabupaten',
    namaPimpinan: 'Iwan Suyatman, S.Sos.',
    jabatan: 'Pj. Bupati Lebak',
    statusLink: 'Siaga',
    noHPProtokol: '+6281211112224',
    agendaBersama: 'Rapat Koordinasi Penanganan Banjir DAS Ciujung',
    fotoLogo: 'KL'
  },
  {
    id: 'REG-05',
    namaDaerah: 'Kota Serang',
    jenis: 'Kota',
    namaPimpinan: 'Yedi Rahmat, S.E.',
    jabatan: 'Pj. Walikota Serang',
    statusLink: 'Aktif',
    noHPProtokol: '+6281211112225',
    agendaBersama: 'HUT Banten ke-26 - Pawai Budaya Daerah Serang',
    fotoLogo: 'KSR'
  },
  {
    id: 'REG-06',
    namaDaerah: 'Kota Tangerang',
    jenis: 'Kota',
    namaPimpinan: 'Dr. Nurdin, S.Sos., M.Si.',
    jabatan: 'Pj. Walikota Tangerang',
    statusLink: 'Tertunda',
    noHPProtokol: '+6281211112226',
    agendaBersama: 'Rapat Integrasi Layanan Transportasi Koridor Provinsi',
    fotoLogo: 'KTG'
  },
  {
    id: 'REG-07',
    namaDaerah: 'Kota Cilegon',
    jenis: 'Kota',
    namaPimpinan: 'H. Helldy Agustian, S.E., S.H.',
    jabatan: 'Walikota Cilegon',
    statusLink: 'Aktif',
    noHPProtokol: '+6281211112227',
    agendaBersama: 'Koordinasi Penanggulangan Kemacetan Akses Penyeberangan Merak',
    fotoLogo: 'KC'
  },
  {
    id: 'REG-08',
    namaDaerah: 'Kota Tangerang Selatan',
    jenis: 'Kota',
    namaPimpinan: 'H. Benyamin Davnie',
    jabatan: 'Walikota Tangerang Selatan',
    statusLink: 'Aktif',
    noHPProtokol: '+6281211112228',
    agendaBersama: 'Sinergi Penataan Batas Wilayah & Layanan Kependudukan',
    fotoLogo: 'KTS'
  }
];

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [activeForm, setActiveForm] = useState<'Protokoler' | 'Pimpinan' | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Free Access Portals
  const [showSopPortal, setShowSopPortal] = useState(false);
  const [showCoordinationPortal, setShowCoordinationPortal] = useState(false);
  const [sopSearch, setSopSearch] = useState('');
  const [selectedSopCategory, setSelectedSopCategory] = useState<'Semua' | 'SOP' | 'Regulasi' | 'Rundown'>('Semua');
  const [selectedSopDetail, setSelectedSopDetail] = useState<SopDocument | null>(null);

  // Coordination Chat Simulator State
  const [activeCoordReg, setActiveCoordReg] = useState<RegencyCityCoordination | null>(null);
  const [simCoordMessage, setSimCoordMessage] = useState('');
  const [simCoordSuccess, setSimCoordSuccess] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const candidates = [
        'http://localhost:8080/api/login.php',
        'http://localhost:8080/proaktif/api/login.php',
        'http://localhost:8080/proaktif_db/api/login.php',
        '/api/login.php'
      ];

      let jsonResult: any = null;
      for (const endpoint of candidates) {
        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
          });
          if (res && res.ok) {
            jsonResult = await res.json();
            if (jsonResult && jsonResult.status === 'success') break;
          }
        } catch (e) {
          // Continue to next endpoint candidate
        }
      }

      setIsLoading(false);

      if (jsonResult && jsonResult.status === 'success' && jsonResult.user) {
        const loggedRole = jsonResult.user.role === 'Protokoler' ? 'Protokoler' : 'Pimpinan';
        onLoginSuccess(loggedRole, jsonResult.user.nama_lengkap || jsonResult.user.username);
        return;
      }

      // 100% Pure Database Verification: No hardcoded fallback
      setError(jsonResult?.message || '❌ GAGAL LOGIN: Akun / Password tidak cocok dengan Database MySQL.');
    } catch (err) {
      setIsLoading(false);
      setError('Terjadi kesalahan koneksi saat memproses login database.');
    }
  };

  const handleToggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e0f2fe] via-[#bae6fd] to-[#f0f9ff] flex flex-col justify-between items-center p-4 relative overflow-hidden select-none">
      
      {/* Decorative Grid and Ambient Light Beams */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(38,157,216,0.15)_1px,transparent_1px),linear-gradient(to_bottom,rgba(38,157,216,0.15)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-40 pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-medium/15 rounded-full blur-3xl pointer-events-none" />

      {/* Top Bar - Official Gov Info */}
      <div className="w-full max-w-5xl flex justify-between items-center py-2.5 px-4 bg-white/70 border border-blue-200 backdrop-blur-sm z-10 rounded-xl shadow-lg">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center p-1.5 shadow-md">
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/e/e1/Coat_of_arms_of_Banten.svg" 
              alt="Logo Banten" 
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <div className="text-[10px] font-black uppercase text-brand-dark tracking-widest leading-none">Pemerintah Provinsi Banten</div>
            <div className="text-[9px] text-slate-800 font-bold leading-normal">Biro Administrasi Pimpinan • Setda Provinsi Banten</div>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <span className="text-[9px] bg-brand-gold/15 text-brand-gold border border-brand-gold/30 px-2.5 py-0.5 rounded-full font-mono font-bold tracking-wider">
            PORTAL RESMI SPBE
          </span>
        </div>
      </div>

      {activeForm === null ? (
        /* --- LANDING PORTAL SELECTOR (PROAKTIF COHESIVE CIRCULAR ORBITAL NAVIGATION HUB) --- */
        <div className="flex-1 flex flex-col items-center justify-center max-w-5xl w-full py-6 z-10 animate-fade-in">
          
          <div className="text-center mb-4 max-w-xl">
            <h1 className="text-2xl sm:text-3xl font-serif font-black text-brand-dark leading-tight">
              Portal Layanan <span className="text-brand-medium font-extrabold">Pro</span><span className="text-brand-dark">Aktif</span> <span className="text-brand-gold font-extrabold">Banten</span>
            </h1>
            <p className="text-[10px] sm:text-xs text-slate-700 font-bold leading-relaxed mt-1 uppercase tracking-widest font-sans">
              Biro Administrasi Pimpinan • Setda Provinsi Banten
            </p>
            <div className="h-0.5 w-24 bg-gradient-to-r from-brand-medium via-slate-400 to-brand-gold mx-auto mt-2 rounded-full animate-pulse" />
          </div>

          {/* Interactive BKN-Style Circular Orbital Layout */}
          <div 
            onMouseEnter={() => setIsExpanded(true)}
            onMouseLeave={() => setIsExpanded(false)}
            onClick={() => setIsExpanded(!isExpanded)}
            className="relative w-[340px] h-[340px] xs:w-[360px] xs:h-[360px] sm:w-[440px] sm:h-[440px] md:w-[480px] md:h-[480px] flex items-center justify-center my-6 cursor-pointer scale-[0.82] min-[360px]:scale-[0.92] min-[400px]:scale-100 sm:scale-100 origin-center transition-all duration-300"
          >
            
            {/* SVG Connecting Lines (Dotted High-Contrast Vectors) */}
            <svg className={`absolute inset-0 w-full h-full pointer-events-none transition-all duration-700 ease-out origin-center ${isExpanded ? 'opacity-60 scale-100 rotate-0' : 'opacity-0 scale-50 rotate-45'}`} viewBox="0 0 100 100">
              {/* Top and Bottom Connections */}
              <line x1="50" y1="50" x2="50" y2="12" stroke="var(--color-brand-gold)" strokeWidth="0.5" strokeDasharray="1.5 1.5" />
              <line x1="50" y1="50" x2="50" y2="88" stroke="var(--color-brand-gold)" strokeWidth="0.5" strokeDasharray="1.5 1.5" />
              {/* Left and Right Connections */}
              <line x1="50" y1="50" x2="12" y2="50" stroke="var(--color-brand-medium)" strokeWidth="0.5" strokeDasharray="1.5 1.5" />
              <line x1="50" y1="50" x2="88" y2="50" stroke="var(--color-brand-medium)" strokeWidth="0.5" strokeDasharray="1.5 1.5" />
            </svg>

            {/* CENTRAL ANCHOR: PROAKTIF LOGO EMBLEM (GLOWING BLUE/WHITE/RED) */}
            <div className={`relative w-30 h-30 xs:w-34 xs:h-34 sm:w-38 sm:h-38 md:w-44 md:h-44 rounded-full bg-white text-gray-900 flex flex-col items-center justify-center shadow-2xl border-4 border-brand-medium z-10 select-none p-3 text-center transition-all duration-500 ${isExpanded ? 'scale-105 shadow-brand-medium/40 border-brand-gold' : 'scale-100 shadow-brand-medium/10'}`}>
              <div className="absolute inset-0 rounded-full bg-brand-medium/10 animate-ping opacity-60" style={{ animationDuration: '3s' }} />
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-white flex items-center justify-center p-1 shadow-inner">
                <img 
                  src="https://upload.wikimedia.org/wikipedia/commons/e/e1/Coat_of_arms_of_Banten.svg" 
                  alt="Logo Banten" 
                  className="w-full h-full object-contain animate-pulse-slow"
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="font-serif font-black text-[11px] sm:text-[13px] tracking-wider text-brand-dark leading-none mt-1.5">PROAKTIF</span>
              <span className="text-[6px] sm:text-[7px] text-brand-gold font-bold font-sans tracking-widest uppercase mt-1 leading-none">Biro Adpim Banten</span>
            </div>

            {/* 1. TOP ORBIT: LOGIN PROTOKOLER (BLUE SECURE GATEWAY) */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveForm('Protokoler');
                setError('');
                setUsername('');
                setPassword('');
              }}
              className={`absolute top-0 w-[100px] h-[100px] xs:w-28 xs:h-28 sm:w-30 sm:h-30 md:w-32 md:h-32 rounded-full bg-white hover:bg-brand-light border-3 border-brand-medium shadow-lg flex flex-col items-center justify-center p-2.5 text-center transition-all duration-500 hover:scale-110 cursor-pointer group z-20
                ${isExpanded 
                  ? 'opacity-100 scale-100 translate-y-0 visible' 
                  : 'opacity-0 scale-50 translate-y-16 pointer-events-none'
                }
              `}
            >
              <div className="w-6.5 h-6.5 xs:w-8 xs:h-8 sm:w-9 sm:h-9 rounded-full bg-brand-light text-brand-medium flex items-center justify-center group-hover:bg-brand-medium group-hover:text-white transition-colors shrink-0">
                <Shield className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span className="text-[9px] xs:text-[10px] sm:text-[11px] font-black text-brand-dark uppercase tracking-tight mt-1 leading-none">Login Staf</span>
              <span className="text-[7.5px] xs:text-[8px] sm:text-[9px] text-brand-medium font-extrabold uppercase tracking-wider mt-0.5">Protokoler</span>
            </button>

            {/* 2. LEFT ORBIT: SOP & REGULASI (RED ACCENT KNOWLEDGE BASE) */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowSopPortal(true);
                setSelectedSopDetail(null);
                setSopSearch('');
              }}
              className={`absolute left-0 w-[100px] h-[100px] xs:w-28 xs:h-28 sm:w-30 sm:h-30 md:w-32 md:h-32 rounded-full bg-white hover:bg-brand-accent border-3 border-brand-gold shadow-lg flex flex-col items-center justify-center p-2.5 text-center transition-all duration-500 hover:scale-110 cursor-pointer group z-20
                ${isExpanded 
                  ? 'opacity-100 scale-100 translate-x-0 visible' 
                  : 'opacity-0 scale-50 translate-x-16 pointer-events-none'
                }
              `}
            >
              <div className="w-6.5 h-6.5 xs:w-8 xs:h-8 sm:w-9 sm:h-9 rounded-full bg-brand-accent text-brand-gold flex items-center justify-center group-hover:bg-brand-gold group-hover:text-white transition-colors shrink-0">
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span className="text-[9px] xs:text-[10px] sm:text-[11px] font-black text-brand-dark uppercase tracking-tight mt-1 leading-none">SOP &amp; Aturan</span>
              <span className="text-[7.5px] xs:text-[8px] sm:text-[9px] text-brand-gold font-extrabold uppercase tracking-wider mt-0.5">Akses Bebas</span>
            </button>

            {/* 3. RIGHT ORBIT: SINERGI DAERAH (BLUE INTEGRATION HUB) */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowCoordinationPortal(true);
                setActiveCoordReg(null);
                setSimCoordSuccess(false);
              }}
              className={`absolute right-0 w-[100px] h-[100px] xs:w-28 xs:h-28 sm:w-30 sm:h-30 md:w-32 md:h-32 rounded-full bg-white hover:bg-brand-light border-3 border-brand-medium shadow-lg flex flex-col items-center justify-center p-2.5 text-center transition-all duration-500 hover:scale-110 cursor-pointer group z-20
                ${isExpanded 
                  ? 'opacity-100 scale-100 translate-x-0 visible' 
                  : 'opacity-0 scale-50 -translate-x-16 pointer-events-none'
                }
              `}
            >
              <div className="w-6.5 h-6.5 xs:w-8 xs:h-8 sm:w-9 sm:h-9 rounded-full bg-brand-light text-brand-medium flex items-center justify-center group-hover:bg-brand-medium group-hover:text-white transition-colors shrink-0">
                <Landmark className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span className="text-[9px] xs:text-[10px] sm:text-[11px] font-black text-brand-dark uppercase tracking-tight mt-1 leading-none">Sinergi Daerah</span>
              <span className="text-[7.5px] xs:text-[8px] sm:text-[9px] text-brand-medium font-extrabold uppercase tracking-wider mt-0.5">Akses Bebas</span>
            </button>

            {/* 4. BOTTOM ORBIT: LOGIN PIMPINAN (RED VIP GATEWAY) */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveForm('Pimpinan');
                setError('');
                setUsername('');
                setPassword('');
              }}
              className={`absolute bottom-0 w-[100px] h-[100px] xs:w-28 xs:h-28 sm:w-30 sm:h-30 md:w-32 md:h-32 rounded-full bg-white hover:bg-brand-accent border-3 border-brand-gold shadow-lg flex flex-col items-center justify-center p-2.5 text-center transition-all duration-500 hover:scale-110 cursor-pointer group z-20
                ${isExpanded 
                  ? 'opacity-100 scale-100 translate-y-0 visible' 
                  : 'opacity-0 scale-50 -translate-y-16 pointer-events-none'
                }
              `}
            >
              <div className="w-6.5 h-6.5 xs:w-8 xs:h-8 sm:w-9 sm:h-9 rounded-full bg-brand-accent text-brand-gold flex items-center justify-center group-hover:bg-brand-gold group-hover:text-white transition-colors shrink-0">
                <Crown className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span className="text-[9px] xs:text-[10px] sm:text-[11px] font-black text-brand-dark uppercase tracking-tight mt-1 leading-none">Login VIP</span>
              <span className="text-[7.5px] xs:text-[8px] sm:text-[9px] text-brand-gold font-extrabold uppercase tracking-wider mt-0.5">Pimpinan</span>
            </button>
          </div>

          {/* User Guide Card */}
          <div className="text-center max-w-sm mt-2">
            <span className="text-[10px] bg-white border border-blue-200 text-brand-dark px-3.5 py-1.5 rounded-full font-extrabold tracking-wide inline-block shadow-md">
              {isExpanded ? '✨ Klik salah satu lingkaran menu di atas untuk masuk' : '👉 Dekatkan kursor (Hover) atau sentuh Logo PROAKTIF di tengah untuk membuka menu'}
            </span>
            <p className="text-[10px] text-slate-800 font-semibold mt-3.5 leading-relaxed px-4">
              Sistem SPBE Administrasi Pimpinan terpadu yang memadukan agenda, regulasi, koordinasi vertikal, dan fasilitasi pimpinan daerah secara langsung.
            </p>
          </div>

        </div>
      ) : (
        /* --- SECURE CREDENTIALS FORM MODAL (HIGH READABILITY) --- */
        <div className="flex-1 flex flex-col items-center justify-center w-full max-w-md py-6 z-10 animate-fade-in">
          
          <div className="w-full bg-white rounded-2xl shadow-2xl border border-blue-500/10 overflow-hidden">
            
            {/* Modal Header */}
            <div className={`p-5 text-white flex items-center justify-between ${
              activeForm === 'Protokoler' 
                ? 'bg-gradient-to-r from-brand-medium to-brand-dark' 
                : 'bg-gradient-to-r from-brand-dark to-slate-900'
            }`}>
              <button
                type="button"
                onClick={() => {
                  setActiveForm(null);
                  setError('');
                  setUsername('');
                  setPassword('');
                }}
                className="flex items-center gap-1.5 text-xs font-black bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg border border-white/20 transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Kembali
              </button>
              
              <div className="text-right">
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-brand-accent font-mono block">
                  {activeForm === 'Protokoler' ? 'Pintu Staf Protokol' : 'Pintu Pimpinan Daerah'}
                </span>
                <span className="text-xs font-black block">Akses Masuk</span>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 sm:p-8">
              
              {/* Alert Error Box with high readability */}
              {error && (
                <div className="mb-5 p-3.5 bg-brand-accent border-2 border-brand-gold/25 rounded-xl text-xs text-brand-gold font-bold flex items-start gap-2.5 animate-pulse-slow">
                  <AlertCircle className="w-5 h-5 shrink-0 text-brand-gold" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                
                <div>
                  <label className="block text-xs font-black text-gray-700 uppercase mb-1.5 tracking-wide">
                    Nama Pengguna / NIP
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <User className="h-4.5 w-4.5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Masukkan nama pengguna / NIP..."
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="block w-full pl-11 pr-4 py-3 bg-slate-50 border-2 border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 font-black placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium focus:border-brand-medium transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-gray-700 uppercase mb-1.5 tracking-wide">
                    Kata Sandi Akun
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Lock className="h-4.5 w-4.5 text-gray-400" />
                    </div>
                    <input
                      type="password"
                      required
                      placeholder="Masukkan kata sandi..."
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="block w-full pl-11 pr-4 py-3 bg-slate-50 border-2 border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 font-black placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium focus:border-brand-medium transition-all"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className={`w-full py-3.5 text-white font-black text-xs sm:text-sm rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-75 disabled:cursor-not-allowed cursor-pointer ${
                      activeForm === 'Protokoler' 
                        ? 'bg-brand-medium hover:bg-brand-dark' 
                        : 'bg-brand-dark hover:bg-slate-900'
                    }`}
                  >
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <KeyRound className="w-4.5 h-4.5 text-white/80" />
                        MASUK SEKARANG
                      </>
                    )}
                  </button>
                </div>

              </form>

              {/* Verified Database Credentials Info Card */}
              <div className="mt-5 border-t border-slate-200/80 pt-4">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-left space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-black text-slate-700 uppercase tracking-wide">
                    <Shield className="w-3.5 h-3.5 text-brand-medium shrink-0" />
                    <span>Kredensial Akun Database MySQL:</span>
                  </div>
                  
                  {activeForm === 'Protokoler' ? (
                    <div className="text-[11px] text-slate-700 font-sans bg-white p-2.5 rounded-lg border border-slate-200 space-y-1">
                      <div className="font-extrabold text-brand-dark flex items-center gap-1 text-[11px]">
                        <span>📌 Akun Akses Staf Protokoler</span>
                      </div>
                      <div className="font-mono text-[10px] text-slate-800 space-y-0.5 pl-1">
                        <div>Username: <strong className="text-blue-900 bg-blue-50 px-1 rounded">protokol</strong></div>
                        <div>Password: <strong className="text-blue-900 bg-blue-50 px-1 rounded">admin123</strong></div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-[11px] text-slate-700 font-sans bg-white p-2.5 rounded-lg border border-slate-200 space-y-1">
                      <div className="font-extrabold text-brand-dark flex items-center gap-1 text-[11px]">
                        <span>📌 Akun Akses Pimpinan (Gubernur)</span>
                      </div>
                      <div className="font-mono text-[10px] text-slate-800 space-y-0.5 pl-1">
                        <div>Username: <strong className="text-blue-900 bg-blue-50 px-1 rounded">pimpinan</strong></div>
                        <div>Password: <strong className="text-blue-900 bg-blue-50 px-1 rounded">pimpinan123</strong></div>
                        <div className="text-[9px] text-slate-500 font-sans mt-1">
                          *Atau NIP Pejabat: <strong className="font-mono text-slate-800">197001012000031001</strong>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <p className="text-[9px] text-slate-400 font-semibold italic text-center leading-tight">
                    Diverifikasi 100% dari tabel <code className="text-slate-600 font-mono">users</code> database MySQL XAMPP
                  </p>
                </div>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* =========================================================================
          PORTAL SOP & REGULASI KEPANITERAAN DAERAH (AKSES BEBAS / PASSWORDLESS)
          ========================================================================= */}
      {showSopPortal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in select-text overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-blue-100 max-w-4xl w-full h-[85vh] md:h-[80vh] flex flex-col overflow-hidden">
            
            {/* Header */}
            <div className="bg-gradient-to-r from-brand-light to-sky-100/50 border-b border-blue-100 p-4 text-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-brand-gold border border-blue-100 shadow-3xs">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-black text-sm sm:text-base text-brand-dark leading-none">Portal Regulasi &amp; SOP Keprotokolan</h3>
                  <span className="text-[9px] text-slate-500 font-bold tracking-widest uppercase block mt-1 font-mono">Biro Adpim Provinsi Banten • Akses Publik</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowSopPortal(false);
                  setSelectedSopDetail(null);
                }}
                className="w-8 h-8 rounded-full bg-black/5 hover:bg-black/10 text-slate-800 flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Portal Content Area */}
            <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden bg-slate-50">
              
              {/* Left Column: List and Search */}
              <div className={`w-full md:w-5/12 border-r border-slate-200 flex flex-col min-h-0 bg-white ${selectedSopDetail ? 'hidden md:flex' : 'flex'}`}>
                {/* Search Bar */}
                <div className="p-3 border-b border-slate-200 bg-slate-50/50 space-y-2 shrink-0">
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Cari SOP, regulasi, pedoman..."
                      value={sopSearch}
                      onChange={(e) => setSopSearch(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  
                  {/* Category Buttons */}
                  <div className="flex gap-1 overflow-x-auto pb-1">
                    {(['Semua', 'SOP', 'Regulasi', 'Rundown'] as const).map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedSopCategory(cat)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide transition shrink-0 cursor-pointer ${
                          selectedSopCategory === cat
                            ? 'bg-blue-700 text-white shadow-3xs'
                            : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Document List */}
                <div className="flex-1 overflow-y-auto p-2 space-y-1 min-h-0">
                  {bantenSopList
                    .filter((doc) => {
                      const matchesCat = selectedSopCategory === 'Semua' || doc.kategori === selectedSopCategory;
                      const matchesSearch = doc.judul.toLowerCase().includes(sopSearch.toLowerCase()) || 
                                            doc.nomor.toLowerCase().includes(sopSearch.toLowerCase()) || 
                                            doc.deskripsi.toLowerCase().includes(sopSearch.toLowerCase());
                      return matchesCat && matchesSearch;
                    })
                    .map((doc) => (
                      <div
                        key={doc.id}
                        onClick={() => setSelectedSopDetail(doc)}
                        className={`p-3 rounded-xl border transition cursor-pointer select-none ${
                          selectedSopDetail?.id === doc.id
                            ? 'bg-brand-light border-brand-medium/50 shadow-3xs'
                            : 'bg-white hover:bg-slate-50/80 border-slate-200/80'
                        }`}
                      >
                        <div className="flex justify-between items-start gap-1">
                          <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${
                            doc.kategori === 'SOP' ? 'bg-brand-light text-brand-medium' :
                            doc.kategori === 'Regulasi' ? 'bg-brand-accent text-brand-gold' : 'bg-slate-100 text-slate-800'
                          }`}>
                            {doc.kategori}
                          </span>
                          <span className="text-[9px] text-slate-400 font-mono font-bold">{doc.id}</span>
                        </div>
                        <h4 className="font-serif font-bold text-[11px] text-slate-800 mt-1 leading-snug line-clamp-2">
                          {doc.judul}
                        </h4>
                        <span className="text-[9px] text-slate-400 font-mono font-extrabold mt-1 block">
                          No: {doc.nomor}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              {/* Right Column: Detailed View */}
              <div className={`flex-1 flex flex-col min-h-0 bg-slate-50/50 ${selectedSopDetail ? 'flex' : 'hidden md:flex'}`}>
                {selectedSopDetail ? (
                  <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                    {/* Detail Body */}
                    <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 min-h-0">
                      {/* Mobile Back Button */}
                      <button
                        type="button"
                        onClick={() => setSelectedSopDetail(null)}
                        className="md:hidden mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl border border-slate-200 w-fit cursor-pointer transition-all duration-200"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Kembali ke Daftar SOP
                      </button>

                      <div className="border-b border-slate-200 pb-3">
                        <span className="text-[9px] bg-brand-medium text-white px-2.5 py-0.5 rounded-full font-bold tracking-widest uppercase">
                          {selectedSopDetail.kategori} DAERAH
                        </span>
                        <h2 className="font-serif font-black text-slate-800 text-sm sm:text-lg mt-2 leading-tight">
                          {selectedSopDetail.judul}
                        </h2>
                        <div className="grid grid-cols-2 gap-2 mt-3 text-[10px] text-slate-500 font-bold font-sans">
                          <div>
                            <span className="text-slate-400 block font-normal">Nomor Dokumen:</span>
                            <span className="font-mono text-slate-700">{selectedSopDetail.nomor}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block font-normal">Instansi Penerbit:</span>
                            <span className="text-slate-700">{selectedSopDetail.instansi}</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">Deskripsi Regulasi</h4>
                        <p className="text-xs text-slate-700 leading-relaxed bg-white p-3 rounded-xl border border-slate-200 font-medium">
                          {selectedSopDetail.deskripsi}
                        </p>
                      </div>

                      <div>
                        <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                          <CheckCircle className="w-3.5 h-3.5 text-blue-600" />
                          Prosedur &amp; Langkah Pelaksanaan
                        </h4>
                        <ol className="space-y-2">
                           {selectedSopDetail.langkahLangkah.map((step, idx) => (
                            <li key={idx} className="flex gap-3 bg-white p-2.5 rounded-xl border border-slate-200 font-medium text-xs text-slate-700 items-start">
                              <span className="w-5 h-5 rounded-full bg-brand-light text-brand-medium text-[10px] font-black flex items-center justify-center shrink-0 border border-brand-light">
                                {idx + 1}
                              </span>
                              <span className="pt-0.5 leading-relaxed">{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>

                    {/* Download Footer */}
                    <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between">
                      <div className="text-[10px] text-slate-400 font-bold">
                        Dibuat secara resmi oleh Pemerintah Provinsi Banten
                      </div>
                      <button
                        type="button"
                        onClick={() => alert(`Simulasi: Berhasil mengunduh berkas "${selectedSopDetail.nomor}.pdf" ke perangkat Anda.`)}
                        className="px-4 py-2 bg-brand-medium hover:bg-brand-medium/90 text-white font-black text-xs rounded-lg transition shadow-2xs hover:shadow-1xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        Unduh Berkas Resmi
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-400">
                    <div className="w-16 h-16 rounded-full bg-brand-light flex items-center justify-center text-brand-medium/60 border border-brand-medium/25 mb-3 shadow-3xs">
                      <Shield className="w-8 h-8" />
                    </div>
                    <h3 className="font-serif font-bold text-slate-700 text-sm">Pratinjau SOP &amp; Regulasi</h3>
                    <p className="text-[10px] text-slate-500 font-medium max-w-xs mt-1.5 leading-relaxed">
                      Silakan pilih salah satu dokumen keprotokolan atau aturan daerah di sebelah kiri untuk membaca juknis detail.
                    </p>
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          PORTAL SINERGI KOORDINASI KABUPATEN/KOTA SE-BANTEN (FREE ACCESS)
          ========================================================================= */}
      {showCoordinationPortal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in select-text overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-blue-100 max-w-4xl w-full h-[85vh] md:h-[80vh] flex flex-col overflow-hidden">
            
            {/* Header */}
            <div className="bg-gradient-to-r from-brand-light to-sky-100/50 border-b border-blue-100 p-4 text-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-brand-gold border border-blue-100 shadow-3xs">
                  <Landmark className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-black text-sm sm:text-base text-brand-dark leading-none">Pusat Sinergi &amp; Koordinasi Wilayah</h3>
                  <span className="text-[9px] text-slate-500 font-bold tracking-widest uppercase block mt-1 font-mono">Sinkronisasi Agenda Provinsi ke 8 Kabupaten / Kota se-Banten</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowCoordinationPortal(false);
                  setActiveCoordReg(null);
                  setSimCoordSuccess(false);
                }}
                className="w-8 h-8 rounded-full bg-black/5 hover:bg-black/10 text-slate-800 flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Portal Content Area */}
            <div className="flex-1 overflow-y-auto bg-slate-50 p-5 sm:p-6">
              
              {!activeCoordReg ? (
                /* Main Regency / City Dashboard */
                <div className="space-y-6">
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl flex items-start gap-3 text-xs leading-relaxed text-blue-900 font-semibold shadow-3xs">
                    <Users className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-black block text-sm mb-0.5 text-blue-950">Integrasi Vertikal &amp; Horizontal Banten</span>
                      Sektor koordinasi ini menghubungkan Biro Administrasi Pimpinan (Provinsi Banten) dengan Kantor Protokol/Ajudan Bupati dan Walikota se-Banten. Klik salah satu daerah di bawah untuk mensimulasikan sinkronisasi jadwal pimpinan atau mengirim pesan koordinasi cepat.
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {regencyCityList.map((reg) => {
                      let statusBg = 'bg-blue-50 text-blue-800 border-blue-200';
                      let statusText = '🔵 Aktif';
                      if (reg.statusLink === 'Siaga') {
                        statusBg = 'bg-red-50 text-red-800 border-red-200';
                        statusText = '🔴 Siaga';
                      } else if (reg.statusLink === 'Tertunda') {
                        statusBg = 'bg-slate-100 text-slate-700 border-slate-300';
                        statusText = '⏳ Tunda';
                      }

                      return (
                        <div
                          key={reg.id}
                          className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-3xs hover:shadow-md transition-all flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex justify-between items-start">
                              <span className="text-[10px] font-extrabold text-blue-800 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded">
                                {reg.jenis}
                              </span>
                              <span className={`text-[8px] font-black uppercase px-2 py-0.5 border rounded-full ${statusBg}`}>
                                {statusText}
                              </span>
                            </div>

                            <h4 className="font-serif font-black text-xs text-slate-800 mt-2.5 leading-tight">
                              {reg.namaDaerah}
                            </h4>
                            <p className="text-[10px] text-slate-500 font-bold mt-1 line-clamp-1">
                              {reg.jabatan}: {reg.namaPimpinan.split(',')[0]}
                            </p>

                            <div className="mt-3 border-t border-slate-100 pt-2.5 space-y-1">
                              <span className="text-[8px] text-slate-400 font-black tracking-wider uppercase block">Agenda Sinkronisasi:</span>
                              <span className="text-[10px] text-slate-700 font-bold block line-clamp-2 leading-relaxed">
                                {reg.agendaBersama}
                              </span>
                            </div>
                          </div>

                          <div className="mt-4 pt-2.5 border-t border-slate-100">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveCoordReg(reg);
                                setSimCoordMessage(`Yth. Tim Protokol ${reg.namaDaerah}, mohon izin mengonfirmasi kesediaan Bapak/Ibu ${reg.jabatan} untuk hadir mendampingi Bapak Gubernur dalam agenda "${reg.agendaBersama}" hari ini. Terima kasih.`);
                                setSimCoordSuccess(false);
                              }}
                              className="w-full py-2 bg-blue-50 border border-blue-200 hover:bg-blue-600 hover:text-white text-blue-700 rounded-lg text-[9px] font-extrabold transition cursor-pointer flex items-center justify-center gap-1 shadow-3xs hover:shadow-2xs"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              Hubungi Protokol
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* Interactive Simulated Chat Window */
                <div className="max-w-xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden flex flex-col animate-fade-in">
                  
                  {/* Chat Header */}
                  <div className="bg-blue-800 text-white p-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-white text-blue-900 font-black flex items-center justify-center text-[10px] shadow-3xs">
                        {activeCoordReg.fotoLogo}
                      </div>
                      <div>
                        <h4 className="text-xs font-black leading-none">{activeCoordReg.namaDaerah}</h4>
                        <span className="text-[9px] text-blue-100 font-bold block mt-0.5">Komunikasi Protokol • WhatsApp Link</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveCoordReg(null)}
                      className="text-[10px] bg-white/10 hover:bg-white/20 border border-white/25 px-2.5 py-1 rounded-lg text-white font-extrabold transition cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>

                  {/* Chat Body */}
                  <div className="p-5 bg-slate-50 space-y-4">
                    <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-xs text-slate-700 font-medium">
                      <span className="font-black text-slate-800 block mb-1">Informasi Penerima:</span>
                      <ul className="space-y-0.5 font-bold text-[11px] text-slate-600">
                        <li>• <span className="text-slate-400">Pimpinan:</span> {activeCoordReg.namaPimpinan}</li>
                        <li>• <span className="text-slate-400">No HP Protokol:</span> {activeCoordReg.noHPProtokol}</li>
                        <li>• <span className="text-slate-400">Agenda Sinergi:</span> {activeCoordReg.agendaBersama}</li>
                      </ul>
                    </div>

                    {!simCoordSuccess ? (
                      <div className="space-y-3">
                        <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">Tulis Pesan Koordinasi (Simulasi)</label>
                        <textarea
                          rows={4}
                          value={simCoordMessage}
                          onChange={(e) => setSimCoordMessage(e.target.value)}
                          className="w-full p-3 bg-white border border-slate-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        />
                        
                        <button
                          type="button"
                          onClick={() => {
                            setSimCoordSuccess(true);
                          }}
                          className="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white font-black text-xs rounded-xl shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Send className="w-4 h-4" />
                          Kirim Pesan Koordinasi via WhatsApp (Simulasi)
                        </button>
                      </div>
                    ) : (
                      <div className="p-6 bg-blue-50 border-2 border-blue-200 rounded-2xl text-center space-y-3 animate-fade-in">
                        <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-800 mx-auto flex items-center justify-center border border-blue-200 shadow-3xs">
                          <Check className="w-6 h-6" />
                        </div>
                        <h4 className="font-serif font-black text-blue-950 text-sm">Pesan Berhasil Dikirimkan!</h4>
                        <p className="text-[11px] text-blue-800 font-semibold leading-relaxed max-w-sm mx-auto">
                          Simulasi integrasi berhasil. Pesan sinkronisasi koordinasi telah diteruskan langsung ke sistem Protokol Kabupaten/Kota {activeCoordReg.namaDaerah}.
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveCoordReg(null)}
                          className="mt-3 px-4 py-2 bg-blue-800 hover:bg-blue-900 text-white font-black text-xs rounded-lg transition cursor-pointer"
                        >
                          Selesai &amp; Kembali
                        </button>
                      </div>
                    )}
                  </div>

                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* Decorative Footer - State Administration Branding */}
      <div className="w-full max-w-xl text-center py-4 z-10">
        <p className="text-[10px] text-white/50 font-bold leading-normal">
          Sistem e-Protokol ProAktif Provinsi Banten terdaftar secara resmi di Badan Siber dan Sandi Negara (BSSN).
        </p>
        <p className="text-[9px] text-white/40 mt-1">
          © {new Date().getFullYear()} Biro Administrasi Pimpinan Sekretariat Daerah Provinsi Banten.
        </p>
      </div>

    </div>
  );
}

