import React, { useState, useRef, useEffect } from 'react';
import { 
  Bell, LogOut, ChevronDown, ChevronUp, FileText, Download, Send, 
  Users, Key, AlertTriangle, Phone, MapPin, Clock, Check, Eye, HelpCircle, 
  ArrowLeft, SendHorizontal, Home, Calendar, Settings, Search, ChevronRight, 
  User, ShieldCheck, HeartPulse, Sparkles, MessageSquare, Compass, Info, CheckCircle2, X
} from 'lucide-react';
import { Agenda, Pejabat, Document, StatusKehadiran, DelegasiDetail, NotulensiHasil } from '../types';

interface PimpinanPanelProps {
  agendas: Agenda[];
  pejabatList: Pejabat[];
  documents: Document[];
  onUpdatePresence: (agendaId: string, pejabatId: string, status: StatusKehadiran, delegasi?: DelegasiDetail) => void;
  onSaveNotulensi?: (agendaId: string, notulensi: NotulensiHasil, attachedDoc?: Document) => void;
  onSendMessage: (agendaId: string, message: string, senderName: string, senderRole: 'Protokoler' | 'Pimpinan' | 'Ajudan' | 'Sistem') => void;
  onLogout: () => void;
}

export default function PimpinanPanel({
  agendas,
  pejabatList,
  documents,
  onUpdatePresence,
  onSaveNotulensi,
  onSendMessage,
  onLogout
}: PimpinanPanelProps) {
  const [currentLeaderId, setCurrentLeaderId] = useState<string>('PJB-01');
  const currentLeader = currentLeaderId === 'PKK'
    ? { id: 'PKK', nama: 'Ketua TP PKK Banten', inisial: 'PK', noHP: '+6281122220004', jabatan: 'Ketua TP PKK Banten', nip: '-', golongan: '-' }
    : (pejabatList.find(p => p.id === currentLeaderId) || pejabatList[0] || { id: 'PJB-01', nama: 'Pj. Gubernur Banten', inisial: 'GUB', noHP: '+62811', jabatan: 'Pimpinan Utama Banten', nip: '196805121994031001', golongan: 'Pembina Utama (IV/e)' });

  // Active Tab: 'dashboard' | 'agenda' | 'documents' | 'contacts' | 'profile'
  const [activeTab, setActiveTab] = useState<'dashboard' | 'agenda' | 'documents' | 'contacts' | 'profile'>('dashboard');

  // UI state
  const [activeAccordion, setActiveAccordion] = useState<string | null>(null);
  const [chatInputs, setChatInputs] = useState<Record<string, string>>({});
  const [showHierarchy, setShowHierarchy] = useState(false);
  
  // Searching & Filtering states
  const [agendaSearch, setAgendaSearch] = useState('');
  const [agendaFilter, setAgendaFilter] = useState<'Semua' | 'VVIP' | 'Hari Ini'>('Semua');
  
  const [docSearch, setDocSearch] = useState('');
  const [docCategoryFilter, setDocCategoryFilter] = useState<string>('Semua');

  const [contactSearch, setContactSearch] = useState('');

  // WhatsApp Simulator Drawer
  const [waSimulateContact, setWaSimulateContact] = useState<Pejabat | null>(null);
  const [waMessageText, setWaMessageText] = useState('');
  const [waChatHistory, setWaChatHistory] = useState<Record<string, Array<{ text: string; isMe: boolean; time: string }>>>({});

  // Security password states
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [selectedMapAgenda, setSelectedMapAgenda] = useState<Agenda | null>(null);
  const [notifications, setNotifications] = useState<string[]>([
    'Agenda "Audiensi Kasepuhan Banten Kidul" memerlukan respons kehadiran Anda segera.',
    'Update dokumen "Rundown_Hari_Jadi_Banten_v2.pdf" telah diunggah oleh Protokol.'
  ]);

  // Mobile Delegation states
  const [mobileDelegationFormId, setMobileDelegationFormId] = useState<string | null>(null);
  const [mobileDelegationNama, setMobileDelegationNama] = useState('');
  const [mobileDelegationJabatan, setMobileDelegationJabatan] = useState('Kepala Bidang');
  const [mobileDelegationNoHP, setMobileDelegationNoHP] = useState('');
  const [mobileDelegationAlasan, setMobileDelegationAlasan] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [viewingPejabatDetail, setViewingPejabatDetail] = useState<Pejabat | null>(null);

  // Live Status Bar Clock State
  const [mobileTime, setMobileTime] = useState('');
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setMobileTime(String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0'));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000 * 30); // update every 30s
    return () => clearInterval(timer);
  }, []);

  const chatEndRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Auto-scroll chats when expanded or messages change
  useEffect(() => {
    if (activeAccordion) {
      setTimeout(() => {
        chatEndRefs.current[activeAccordion]?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [activeAccordion, agendas]);

  const todayStr = new Date().toISOString().split('T')[0];

  // Helper for mouse drag scrolling on desktop
  const handleDragScroll = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (e.type === 'mousedown') {
      el.setAttribute('data-down', 'true');
      el.setAttribute('data-start-x', (e.pageX - el.offsetLeft).toString());
      el.setAttribute('data-scroll-left', el.scrollLeft.toString());
    } else if (e.type === 'mouseleave' || e.type === 'mouseup') {
      el.setAttribute('data-down', 'false');
    } else if (e.type === 'mousemove') {
      if (el.getAttribute('data-down') !== 'true') return;
      e.preventDefault();
      const x = e.pageX - el.offsetLeft;
      const startX = parseFloat(el.getAttribute('data-start-x') || '0');
      const scrollLeft = parseFloat(el.getAttribute('data-scroll-left') || '0');
      const walk = (x - startX) * 1.5;
      el.scrollLeft = scrollLeft - walk;
    }
  };

  // Monthly Calendar Grid State
  const [calMonth, setCalMonth] = useState(new Date().getMonth());
  const [calYear, setCalYear] = useState(new Date().getFullYear());
  const [selectedCalDate, setSelectedCalDate] = useState<string | null>(todayStr);

  const handlePrevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear(prev => prev - 1);
    } else {
      setCalMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear(prev => prev + 1);
    } else {
      setCalMonth(prev => prev + 1);
    }
  };

  const indonesianMonths = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const formatIndonesianDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
      return `${days[d.getDay()]}, ${d.getDate()} ${indonesianMonths[d.getMonth()]} ${d.getFullYear()}`;
    } catch (e) {
      return dateStr;
    }
  };

  const myAgendas = agendas.filter(evt => {
    if (currentLeaderId === 'PKK') {
      return evt.prioritas === 'Rendah' || evt.kategori.toLowerCase().includes('pkk');
    }
    return evt.pesertaIds.includes(currentLeaderId);
  });

  // Find any event that starts within 30 minutes where status is still "Menunggu"
  const pendingAgendas = myAgendas.filter(evt => {
    return (evt.kehadiran[currentLeaderId] || 'Menunggu') === 'Menunggu';
  });

  const confirmedAgendas = myAgendas.filter(evt => {
    const stat = evt.kehadiran[currentLeaderId] || 'Menunggu';
    return ['Hadir', 'OTW'].includes(stat);
  });

  const handleSendChat = (agendaId: string) => {
    const text = chatInputs[agendaId] || '';
    if (!text.trim()) return;
    
    onSendMessage(agendaId, text, currentLeader.nama, 'Pimpinan');
    setChatInputs(prev => ({ ...prev, [agendaId]: '' }));
  };

  const getStatusBadgeClass = (status: StatusKehadiran) => {
    switch (status) {
      case 'Hadir': return 'bg-emerald-500 text-white border-emerald-600';
      case 'OTW': return 'bg-sky-500 text-white border-sky-600';
      case 'Tunda': return 'bg-amber-500 text-white border-amber-600';
      case 'Diwakilkan': return 'bg-purple-500 text-white border-purple-600';
      case 'Batal': return 'bg-rose-500 text-white border-rose-600';
      default: return 'bg-gray-400 text-white border-gray-500 animate-pulse';
    }
  };

  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 11) return 'Selamat Pagi';
    if (hr < 15) return 'Selamat Siang';
    if (hr < 19) return 'Selamat Sore';
    return 'Selamat Malam';
  };

  // WhatsApp Simulation dispatch handler
  const handleSendWaMessage = () => {
    if (!waSimulateContact || !waMessageText.trim()) return;
    const contactId = waSimulateContact.id;
    const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
    
    const newMsg = {
      text: waMessageText,
      isMe: true,
      time: timeStr
    };

    const currentHistory = waChatHistory[contactId] || [];
    const updatedHistory = [...currentHistory, newMsg];
    
    setWaChatHistory(prev => ({
      ...prev,
      [contactId]: updatedHistory
    }));
    setWaMessageText('');

    // Trigger auto-reply simulation
    setTimeout(() => {
      const replyTimeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
      const replies = [
        `Siap petunjuk, Bapak Gubernur. Instruksi segera dikoordinasikan.`,
        `Baik Bapak, kami sedang berada di lokasi untuk mempersiapkan rundown acara secara matang.`,
        `Siap dipahami, Bapak. Kami laporkan berkas kehadiran lengkap dalam 10 menit ke depan.`,
        `Laporan dikoordinasikan segera dengan jajaran dinas terkait, Bapak.`
      ];
      const randomReply = replies[Math.floor(Math.random() * replies.length)];
      
      setWaChatHistory(prev => ({
        ...prev,
        [contactId]: [...(prev[contactId] || []), { text: randomReply, isMe: false, time: replyTimeStr }]
      }));
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center py-0 sm:py-8 px-0 sm:px-4 font-sans select-none">
      <div className="flex flex-col lg:flex-row items-center justify-center gap-8 max-w-5xl w-full p-4">
        
        {/* Simulator Desktop Guide Card */}
        <div className="text-xs text-slate-800 hidden lg:block w-72 shrink-0 space-y-2">
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-md">
            <p className="font-extrabold text-brand-dark flex items-center gap-1.5 mb-2 text-xs uppercase tracking-wider">
              Portal Pimpinan Banten
            </p>
            <p className="text-xs leading-relaxed text-slate-600 font-medium">
              Anda masuk sebagai <span className="text-slate-900 font-extrabold">{currentLeader.nama}</span>. Gunakan menu bawah interaktif untuk memantau agenda dinas, merespons undangan VIP secara cepat, menelaah berkas, dan berkoordinasi langsung dengan para ajudan.
            </p>
          </div>
        </div>

        {/* Outer Mobile Shell Simulator */}
        <div className="relative w-full max-w-full sm:max-w-[375px] h-screen sm:h-[780px] bg-transparent sm:bg-gray-900 rounded-none sm:rounded-[42px] p-0 sm:p-2 shadow-none sm:shadow-xl border-0 sm:border-4 border-gray-700 flex flex-col transition-all duration-300">
        
        {/* Notch & Speaker / Camera */}
        <div className="hidden sm:flex absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-gray-900 rounded-b-2xl z-50 items-center justify-around px-4">
          <div className="w-12 h-1 bg-gray-800 rounded-full" />
          <div className="w-2.5 h-2.5 rounded-full bg-gray-950 border border-gray-800 flex items-center justify-center">
            <div className="w-1 h-1 rounded-full bg-blue-900" />
          </div>
        </div>

        {/* Device Inner Content */}
        <div className="w-full h-full bg-slate-50 rounded-none sm:rounded-[32px] overflow-hidden flex flex-col relative border-0 sm:border border-slate-200 sm:border-gray-950">
          
          {/* Status Bar */}
          <div className="pt-3 sm:pt-8 px-4 sm:px-6 pb-2.5 bg-white text-gray-950 text-xs flex justify-between items-center shrink-0 border-b border-gray-150">
            <span className="font-extrabold text-xs text-gray-950">{mobileTime || '10:15'} WIB</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] bg-emerald-50 text-emerald-800 px-1.5 py-0.5 rounded font-extrabold border border-emerald-100">TERKONEKSI</span>
              <div className="w-4 h-2.5 border border-gray-900 rounded-sm p-0.5 flex items-center">
                <div className="h-full w-2.5 bg-emerald-600 rounded-2xs" />
              </div>
            </div>
          </div>

          {/* Sticky Elegant App Header - Streamlined & Grid Aligned */}
          <div className="bg-white px-4 py-2.5 border-b border-gray-200 flex items-center justify-between shrink-0 relative">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-slate-950 text-white border border-gray-200 flex items-center justify-center font-black text-xs shadow-3xs shrink-0">
                {currentLeader.inisial}
              </div>
              <div className="min-w-0">
                <div className="text-[9px] text-gray-500 font-bold uppercase tracking-wider leading-none">PILIH PIMPINAN</div>
                <select
                  value={currentLeaderId}
                  onChange={(e) => {
                    setCurrentLeaderId(e.target.value);
                    setActiveAccordion(null);
                  }}
                  className="bg-transparent text-xs font-black text-gray-950 border-none p-0 focus:ring-0 cursor-pointer focus:outline-none pr-3 select-none leading-tight"
                  style={{ 
                    WebkitAppearance: 'none', 
                    appearance: 'none', 
                    background: 'url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/svg\' width=\'10\' height=\'10\' fill=\'none\' stroke=\'%23000\' stroke-width=\'2\' viewBox=\'0 0 24 24\'><path d=\'M6 9l6 6 6-6\'/></svg>") no-repeat right center', 
                    paddingRight: '12px' 
                  }}
                >
                  {pejabatList.map(p => (
                    <option key={p.id} value={p.id}>{p.nama} ({p.inisial})</option>
                  ))}
                  <option value="PKK">Ketua TP PKK Banten (PK)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Lonceng Notifikasi */}
              <div className="relative">
                <button 
                  type="button"
                  id="btn-mobile-notif"
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-1.5 rounded-lg bg-gray-50 text-gray-800 hover:bg-gray-100 border border-gray-200 transition relative cursor-pointer"
                >
                  <Bell className="w-3.5 h-3.5" />
                  {notifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-600 text-white rounded-full text-[8px] font-bold flex items-center justify-center border border-white">
                      {notifications.length}
                    </span>
                  )}
                </button>

                {/* Dropdown Notif */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-xl border border-gray-200 p-3 z-50 animate-fade-in text-gray-900">
                    <div className="flex justify-between items-center mb-2 pb-1.5 border-b border-gray-150">
                      <span className="text-[9px] font-extrabold text-gray-900 uppercase tracking-wider">Notifikasi Sistem</span>
                      <button 
                        type="button" 
                        onClick={() => setNotifications([])}
                        className="text-[9px] text-red-600 hover:underline font-extrabold"
                      >
                        Bersihkan
                      </button>
                    </div>
                    {notifications.length === 0 ? (
                      <p className="text-[9px] text-gray-500 text-center py-2 italic">Tidak ada pemberitahuan baru</p>
                    ) : (
                      <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                        {notifications.map((n, i) => (
                          <div key={i} className="text-[10px] bg-amber-50 p-2 rounded-lg border border-amber-150 leading-relaxed text-gray-900 font-semibold">
                            🔔 {n}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main Content Area - Renders based on activeTab */}
          <div className="flex-1 overflow-y-auto bg-slate-50 flex flex-col p-4 space-y-4">

            {/* TAB 1: DASHBOARD / HOME */}
            {activeTab === 'dashboard' && (
              <div className="space-y-4 animate-fade-in">
                
                {/* 1. Welcome & Weather Card */}
                <div className="bg-white p-4.5 rounded-2xl border-2 border-gray-300 text-gray-950 relative">
                  <div className="flex justify-between items-start z-10 relative">
                    <div>
                      <p className="text-xs text-gray-600 uppercase tracking-wider font-extrabold">
                        {getGreeting()}, Bapak
                      </p>
                      <h3 className="font-sans text-base font-black mt-1 text-gray-950 leading-tight">
                        {currentLeader.nama}
                      </h3>
                      <p className="text-xs text-blue-800 mt-2 font-bold flex items-center gap-1">
                        📅 {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                    <div className="text-right bg-gray-100 px-3 py-2 rounded-xl border border-gray-300">
                      <span className="text-xs font-bold text-gray-800">☀️ Serang</span>
                      <p className="text-xs font-black text-blue-800">31°C</p>
                    </div>
                  </div>
                </div>

                {/* 2. Grid Statistics */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button 
                    onClick={() => setActiveTab('agenda')}
                    className="bg-white p-3 rounded-xl border-2 border-gray-300 flex flex-col items-start hover:bg-gray-100 transition text-left"
                  >
                    <span className="p-1 rounded-lg bg-blue-100 text-blue-950 mb-2">
                      <Calendar className="w-5 h-5" />
                    </span>
                    <span className="text-xl font-black text-gray-950 leading-none">{myAgendas.length}</span>
                    <span className="text-xs text-gray-700 mt-1 font-extrabold">Total Agenda</span>
                  </button>

                  <button 
                    onClick={() => {
                      setActiveTab('agenda');
                      setAgendaFilter('Semua');
                    }}
                    className={`p-3 rounded-xl border-2 transition text-left flex flex-col items-start ${
                      pendingAgendas.length > 0 
                        ? 'bg-amber-50 border-amber-400 hover:bg-amber-100' 
                        : 'bg-white border-gray-300 hover:bg-gray-100'
                    }`}
                  >
                    <span className={`p-1 rounded-lg mb-2 ${
                      pendingAgendas.length > 0 ? 'bg-amber-200 text-amber-950' : 'bg-gray-100 text-gray-700'
                    }`}>
                      <AlertTriangle className="w-5 h-5" />
                    </span>
                    <span className="text-xl font-black text-gray-950 leading-none">{pendingAgendas.length}</span>
                    <span className="text-xs text-gray-700 mt-1 font-extrabold">Butuh Respons</span>
                  </button>

                  <button 
                    onClick={() => setActiveTab('documents')}
                    className="bg-white p-3 rounded-xl border-2 border-gray-300 flex flex-col items-start hover:bg-gray-100 transition text-left"
                  >
                    <span className="p-1 rounded-lg bg-purple-100 text-purple-950 mb-2">
                      <FileText className="w-5 h-5" />
                    </span>
                    <span className="text-xl font-black text-gray-950 leading-none">{documents.length}</span>
                    <span className="text-xs text-gray-700 mt-1 font-extrabold">Dokumen Dinas</span>
                  </button>

                  <button 
                    onClick={() => setActiveTab('profile')}
                    className="bg-white p-3 rounded-xl border-2 border-gray-300 flex flex-col items-start hover:bg-gray-100 transition text-left"
                  >
                    <span className="p-1 rounded-lg bg-blue-100 text-blue-950 mb-2">
                      <Users className="w-5 h-5" />
                    </span>
                    <span className="text-xl font-black text-gray-950 leading-none">{pejabatList.length}</span>
                    <span className="text-xs text-gray-700 mt-1 font-extrabold">Hubungan Kontak</span>
                  </button>
                </div>

                {/* 3. Decision Callout Engine */}
                {pendingAgendas.length > 0 ? (
                  <div className="bg-amber-50 border-2 border-amber-400 p-4 rounded-2xl space-y-3">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
                      <span className="text-xs font-black text-amber-950 uppercase tracking-wide">Konfirmasi Kehadiran Pimpinan</span>
                    </div>
                    
                    <div className="p-3 bg-white rounded-xl border border-amber-300">
                      <p className="text-xs font-extrabold text-gray-950 leading-snug">{pendingAgendas[0].judul}</p>
                      <p className="text-xs text-gray-700 mt-1 font-semibold">Jam {pendingAgendas[0].jam} WIB • {pendingAgendas[0].tempat}</p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onUpdatePresence(pendingAgendas[0].id, currentLeaderId, 'Hadir')}
                        className="py-2 bg-blue-700 hover:bg-blue-800 text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer border border-blue-800"
                      >
                        ✓ HADIR
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdatePresence(pendingAgendas[0].id, currentLeaderId, 'OTW')}
                        className="py-2 bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer border border-sky-600"
                      >
                        🚗 OTW
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileDelegationFormId(pendingAgendas[0].id);
                          setMobileDelegationNama('');
                          setMobileDelegationNoHP('');
                          setMobileDelegationAlasan('');
                        }}
                        className="py-2 bg-purple-700 hover:bg-purple-800 text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer border border-purple-700"
                      >
                        👤 WAKIL
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-blue-50 border-2 border-blue-400 p-4 rounded-2xl flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-blue-800 shrink-0" />
                    <div>
                      <p className="text-sm font-extrabold text-blue-950 leading-none">Semua Agenda Terjawab</p>
                      <p className="text-xs text-blue-900 mt-1 font-semibold">Seluruh konfirmasi kehadiran pimpinan telah terisi dengan rapi.</p>
                    </div>
                  </div>
                )}

                {/* ==================== VIP LIVE MONITOR ==================== */}
                <div className="bg-white rounded-2xl border-2 border-gray-300 p-4 space-y-3 shadow-3xs">
                  <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                    <div className="flex items-center gap-1.5">
                      <span className="relative flex h-2 w-2 shrink-0">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                      </span>
                      <span className="text-xs font-black text-gray-900 uppercase">
                        VIP Live Monitor
                      </span>
                    </div>
                    <span className="text-[8px] bg-slate-900 text-brand-gold px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                      STATUS REAL-TIME
                    </span>
                  </div>

                  {(() => {
                    const upcomingJointAgenda = agendas.find(evt => evt.pesertaIds.length > 1);
                    if (!upcomingJointAgenda) {
                      return (
                        <p className="text-xs text-gray-500 italic text-center py-4 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                          Tidak ada agenda koordinasi VIP terdekat yang melibatkan beberapa pimpinan.
                        </p>
                      );
                    }

                    return (
                      <div className="space-y-3 font-sans">
                        <div className="bg-[#122c54] text-white p-3 rounded-xl shadow-xs">
                          <p className="text-[9px] text-[#bf9c30] font-extrabold uppercase tracking-widest font-mono">AGENDA KOORDINASI VIP TERDEKAT</p>
                          <h4 className="text-xs font-serif font-bold leading-tight mt-1 truncate">{upcomingJointAgenda.judul}</h4>
                          <div className="flex justify-between items-center text-[10px] text-gray-300 font-medium mt-2 pt-1.5 border-t border-white/10">
                            <span>🕒 {upcomingJointAgenda.jam} WIB</span>
                            <span className="truncate max-w-[130px]">📍 {upcomingJointAgenda.tempat.split(',')[0]}</span>
                          </div>
                        </div>

                        {/* Status Grid for Each Leader */}
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          {pejabatList.map(pjb => {
                            const isInvited = upcomingJointAgenda.pesertaIds.includes(pjb.id);
                            const status = upcomingJointAgenda.kehadiran[pjb.id] || 'Menunggu';
                            
                            let badgeStyle = "bg-gray-100 text-gray-400 border-gray-200";
                            if (isInvited) {
                              if (status === 'Hadir') badgeStyle = "bg-blue-50 text-blue-700 border-blue-200";
                              else if (status === 'OTW') badgeStyle = "bg-emerald-50 text-emerald-700 border-emerald-200 animate-pulse";
                              else if (status === 'Tunda') badgeStyle = "bg-amber-50 text-amber-700 border-amber-200";
                              else if (status === 'Diwakilkan') badgeStyle = "bg-purple-50 text-purple-700 border-purple-200";
                              else if (status === 'Batal') badgeStyle = "bg-rose-50 text-rose-700 border-rose-200";
                            }

                            return (
                              <div key={pjb.id} className="p-2 bg-slate-50 border border-gray-150 rounded-lg flex items-center justify-between gap-1.5">
                                <div className="min-w-0">
                                  <p className="text-[10px] font-black text-gray-900 leading-tight truncate">{pjb.nama.split(',')[0]}</p>
                                  <p className="text-[8px] text-gray-500 font-semibold truncate leading-none mt-0.5">{pjb.jabatan}</p>
                                </div>
                                <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded border uppercase shrink-0 ${badgeStyle}`}>
                                  {isInvited ? status : 'TDK TERLIBAT'}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* ==================== CHAT HUB TERPADU ==================== */}
                <div className="bg-white rounded-2xl border-2 border-gray-300 p-4 space-y-3 shadow-3xs">
                  <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                    <div className="flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-gray-900 shrink-0" />
                      <span className="text-xs font-black text-gray-900 uppercase">
                        Chat Hub Terpadu
                      </span>
                    </div>
                    <span className="text-[8px] text-gray-400 font-extrabold font-mono">BROADCAST KOORDINASI</span>
                  </div>

                  {(() => {
                    // Find agendas that have chat messages, or fallback to first agenda
                    const chatAgendas = agendas.filter(evt => evt.chat.length > 0 || evt.pesertaIds.includes(currentLeaderId));
                    if (chatAgendas.length === 0) return null;

                    return (
                      <div className="space-y-2.5 font-sans">
                        {/* Feed Box */}
                        <div className="h-32 overflow-y-auto bg-slate-50 border border-gray-150 rounded-xl p-2.5 space-y-2">
                          {(() => {
                            const allChats = chatAgendas.flatMap(evt => 
                              evt.chat.map(c => ({ ...c, agendaTitle: evt.judul, agendaId: evt.id }))
                            ).sort((a, b) => b.id.localeCompare(a.id)); // Newest first

                            if (allChats.length === 0) {
                              return <p className="text-[10px] text-gray-400 italic text-center py-8">Belum ada obrolan masuk di agenda manapun.</p>;
                            }

                            return allChats.slice(0, 4).map((c) => {
                              const isMe = c.senderName === currentLeader.nama;
                              return (
                                <div key={c.id} className="text-[9px] bg-white p-2 rounded-lg border border-gray-200/80 shadow-3xs space-y-1">
                                  <div className="flex justify-between items-center text-[7.5px] text-gray-500 font-semibold font-mono">
                                    <span className="truncate max-w-[120px] font-black uppercase text-blue-900">📂 {c.agendaTitle}</span>
                                    <span>{c.timestamp}</span>
                                  </div>
                                  <p className="text-[9.5px] text-gray-800 leading-normal">
                                    <strong className="text-gray-950 font-black">{c.senderName}:</strong> {c.message}
                                  </p>
                                </div>
                              );
                            });
                          })()}
                        </div>

                        {/* Broadcast Input directly inside Dashboard */}
                        <div className="space-y-1.5">
                          <label className="text-[8px] font-extrabold text-gray-400 uppercase tracking-widest font-mono">Broadcast Ke Agenda Terdekat:</label>
                          <div className="flex gap-1">
                            <input
                              type="text"
                              id="dashboard-broadcast-input"
                              placeholder="Kirim pesan koordinasi darurat ke agenda terdekat..."
                              className="flex-1 px-3 py-1.5 bg-slate-50 border border-gray-200 rounded-lg text-[10px] text-gray-800 focus:outline-none focus:bg-white"
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  const inputEl = document.getElementById('dashboard-broadcast-input') as HTMLInputElement;
                                  if (inputEl && inputEl.value.trim() && myAgendas.length > 0) {
                                    handleSendChat(myAgendas[0].id);
                                    // Copy value to chat input and trigger it
                                    setChatInputs(prev => ({ ...prev, [myAgendas[0].id]: inputEl.value }));
                                    setTimeout(() => {
                                      handleSendChat(myAgendas[0].id);
                                      inputEl.value = '';
                                    }, 50);
                                  }
                                }
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const inputEl = document.getElementById('dashboard-broadcast-input') as HTMLInputElement;
                                if (inputEl && inputEl.value.trim() && myAgendas.length > 0) {
                                  setChatInputs(prev => ({ ...prev, [myAgendas[0].id]: inputEl.value }));
                                  setTimeout(() => {
                                    handleSendChat(myAgendas[0].id);
                                    inputEl.value = '';
                                  }, 50);
                                }
                              }}
                              className="p-1.5 bg-brand-medium hover:bg-brand-dark text-white rounded-lg transition-all flex items-center justify-center cursor-pointer"
                            >
                              <SendHorizontal className="w-3.5 h-3.5 text-brand-gold" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Monthly Calendar View */}
                <div className="bg-white rounded-2xl border-2 border-gray-300 p-4 space-y-4">
                  <div className="flex justify-between items-center pb-2.5 border-b-2 border-gray-200">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-gray-900" />
                      <span className="text-xs font-black text-gray-900 uppercase">
                        Kalender Agenda Bulanan
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 font-sans">
                      <button
                        type="button"
                        onClick={handlePrevMonth}
                        className="p-1 rounded-lg hover:bg-slate-100 text-gray-700 hover:text-black transition cursor-pointer border border-gray-200"
                      >
                        <ChevronRight className="w-4 h-4 rotate-180" />
                      </button>
                      <span className="text-xs font-black text-gray-950 min-w-[85px] text-center">
                        {indonesianMonths[calMonth]} {calYear}
                      </span>
                      <button
                        type="button"
                        onClick={handleNextMonth}
                        className="p-1 rounded-lg hover:bg-slate-100 text-gray-700 hover:text-black transition cursor-pointer border border-gray-200"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Calendar Grid */}
                  <div>
                    {/* Days of week header */}
                    <div className="grid grid-cols-7 gap-1 text-center mb-1 font-sans">
                      {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((d, idx) => (
                        <span key={d} className={`text-[11px] font-black py-1 ${idx === 0 ? 'text-rose-600' : 'text-gray-500'}`}>
                          {d}
                        </span>
                      ))}
                    </div>

                    {/* Calendar Cells */}
                    <div className="grid grid-cols-7 gap-1 font-sans">
                      {(() => {
                        const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
                        const firstDayIndex = new Date(calYear, calMonth, 1).getDay();
                        const prevMonthDays = new Date(calYear, calMonth, 0).getDate();
                        const cells: Array<{ day: number; isCurrentMonth: boolean; dateStr: string }> = [];

                        // Prev month filler
                        for (let i = firstDayIndex - 1; i >= 0; i--) {
                          const d = prevMonthDays - i;
                          const m = calMonth === 0 ? 11 : calMonth - 1;
                          const y = calMonth === 0 ? calYear - 1 : calYear;
                          cells.push({
                            day: d,
                            isCurrentMonth: false,
                            dateStr: `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
                          });
                        }

                        // Current month days
                        for (let d = 1; d <= daysInMonth; d++) {
                          cells.push({
                            day: d,
                            isCurrentMonth: true,
                            dateStr: `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
                          });
                        }

                        // Next month filler
                        const totalCells = cells.length;
                        const remainingCells = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
                        for (let d = 1; d <= remainingCells; d++) {
                          const m = calMonth === 11 ? 0 : calMonth + 1;
                          const y = calMonth === 11 ? calYear + 1 : calYear;
                          cells.push({
                            day: d,
                            isCurrentMonth: false,
                            dateStr: `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
                          });
                        }

                        return cells.map((cell, idx) => {
                          const isSelected = selectedCalDate === cell.dateStr;
                          const dayAgendas = myAgendas.filter(evt => evt.tanggal === cell.dateStr);
                          const hasAgenda = dayAgendas.length > 0;
                          
                          // Determine border/bg styles
                          let cellStyle = "aspect-square rounded-lg text-xs font-bold flex flex-col items-center justify-between p-1 transition relative cursor-pointer ";
                          if (!cell.isCurrentMonth) {
                            cellStyle += "text-gray-400 hover:bg-slate-50 ";
                          } else {
                            cellStyle += "text-gray-950 font-bold hover:bg-slate-100 ";
                          }

                          if (hasAgenda && cell.isCurrentMonth) {
                            cellStyle += "bg-blue-50 text-blue-950 border-2 border-blue-300 font-black ";
                          } else if (hasAgenda && !cell.isCurrentMonth) {
                            cellStyle += "bg-blue-50/20 text-blue-700/40 border border-blue-100/30 ";
                          }

                          if (isSelected) {
                            cellStyle += "ring-2 ring-gray-950 bg-gray-950! text-white! font-black! border-gray-950! ";
                          }

                          // Highlight pending
                          const hasPending = dayAgendas.some(evt => (evt.kehadiran[currentLeaderId] || 'Menunggu') === 'Menunggu');

                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setSelectedCalDate(cell.dateStr);
                                if (!cell.isCurrentMonth) {
                                  const d = new Date(cell.dateStr);
                                  setCalMonth(d.getMonth());
                                  setCalYear(d.getFullYear());
                                }
                              }}
                              className={cellStyle}
                            >
                              <span>{cell.day}</span>
                              {hasAgenda && (
                                <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-[#d4af37]' : hasPending ? 'bg-amber-400 animate-pulse' : 'bg-blue-500'}`} />
                              )}
                            </button>
                          );
                        });
                      })()}
                    </div>
                  </div>

                  {/* Selected Date Detail Area */}
                  {selectedCalDate && (
                    <div className="pt-4 border-t border-gray-150 space-y-3 animate-fade-in font-sans">
                      <div className="flex justify-between items-center bg-gray-100 p-3.5 rounded-xl border-2 border-gray-300">
                        <span className="text-xs font-black text-gray-900">
                          Agenda Tanggal: {formatIndonesianDate(selectedCalDate)}
                        </span>
                        {myAgendas.filter(evt => evt.tanggal === selectedCalDate).length > 0 && (
                          <span className="text-xs font-black bg-gray-950 text-white px-3 py-1 rounded-lg">
                            {myAgendas.filter(evt => evt.tanggal === selectedCalDate).length} Agenda
                          </span>
                        )}
                      </div>

                      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                        {(() => {
                          const filtered = myAgendas.filter(evt => evt.tanggal === selectedCalDate);
                          if (filtered.length === 0) {
                            return (
                              <p className="text-xs text-gray-500 italic text-center py-4 bg-gray-50 rounded-xl border border-gray-100">
                                Tidak ada agenda dinas terdaftar pada tanggal ini.
                              </p>
                            );
                          }

                          return filtered.map(evt => {
                            const status = evt.kehadiran[currentLeaderId] || 'Menunggu';
                            return (
                              <div key={evt.id} className="p-4 bg-white hover:bg-slate-50 border-2 border-gray-200 rounded-xl transition space-y-3 shadow-3xs">
                                <div className="flex justify-between items-center gap-2">
                                  <span className="text-xs font-extrabold text-gray-900 bg-amber-100 border border-amber-300 px-2.5 py-1 rounded-lg">
                                    Pukul {evt.jam} WIB
                                  </span>
                                  <span className={`text-xs font-bold px-3 py-1 rounded-lg border ${
                                    status === 'Hadir' ? 'bg-blue-100 text-blue-900 border-blue-300' :
                                    status === 'OTW' ? 'bg-sky-100 text-sky-900 border-sky-300' :
                                    status === 'Menunggu' ? 'bg-amber-100 text-amber-900 border-amber-300 animate-pulse' :
                                    status === 'Diwakilkan' ? 'bg-purple-100 text-purple-900 border-purple-300' :
                                    'bg-gray-100 text-gray-700 border-gray-300'
                                  }`}>
                                    Status: {status.toUpperCase()}
                                  </span>
                                </div>
                                <div>
                                  <h4 className="text-sm font-extrabold text-gray-950 leading-snug">
                                    {evt.judul}
                                  </h4>
                                  <p className="text-xs text-gray-700 mt-1 font-medium bg-gray-50 p-2 rounded-lg border border-gray-150">
                                    Tempat: {evt.tempat}
                                  </p>
                                </div>

                                {/* Redirect Action Button */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveTab('agenda');
                                    setActiveAccordion(evt.id);
                                    setAgendaFilter('Semua');
                                    setAgendaSearch('');
                                    // Smooth scroll to the element
                                    setTimeout(() => {
                                      const el = document.getElementById(`mobile-agenda-card-${evt.id}`);
                                      if (el) {
                                        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                      }
                                    }, 150);
                                  }}
                                  className="w-full py-2.5 px-4 bg-gray-950 hover:bg-gray-800 text-white font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer border border-gray-950 shadow-sm"
                                >
                                  <Eye className="w-4 h-4 text-blue-400 shrink-0" />
                                  <span className="text-center leading-tight">Buka Agenda &amp; Konfirmasi Hadir</span>
                                </button>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </div>
                  )}
                </div>

                {/* 4. Elegant Timeline View */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black text-gray-900 uppercase tracking-wider">Jadwal Hari Ini</span>
                    <button 
                      onClick={() => setActiveTab('agenda')}
                      className="text-xs text-emerald-800 font-black hover:underline"
                    >
                      Lihat Semua
                    </button>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border-2 border-gray-300 space-y-4 shadow-3xs">
                    {myAgendas.length === 0 ? (
                      <p className="text-sm text-gray-500 italic text-center py-4">Belum ada agenda terdaftar hari ini</p>
                    ) : (
                      <div className="relative border-l-2 border-gray-300 pl-5 ml-2 space-y-5">
                        {myAgendas.slice(0, 3).map((evt) => {
                          const status = evt.kehadiran[currentLeaderId] || 'Menunggu';
                          return (
                            <div key={evt.id} className="relative">
                              {/* Circle node indicator */}
                              <div className={`absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full border-2 bg-white ${
                                status === 'Hadir' ? 'border-blue-700 bg-blue-100' :
                                status === 'OTW' ? 'border-sky-600 bg-sky-100' :
                                status === 'Menunggu' ? 'border-amber-500 bg-amber-150' : 'border-gray-400'
                              }`} />
                              
                              <div className="flex justify-between items-center gap-2">
                                <span className="text-xs font-black text-white bg-gray-950 px-2.5 py-0.5 rounded-lg">
                                  {evt.jam} WIB
                                </span>
                                <span className={`text-xs font-black px-2 py-0.5 rounded-lg border ${
                                  status === 'Hadir' ? 'bg-blue-100 text-blue-950 border-blue-300' :
                                  status === 'OTW' ? 'bg-sky-100 text-sky-950 border-sky-300' :
                                  status === 'Menunggu' ? 'bg-amber-100 text-amber-950 border-amber-300 animate-pulse' :
                                  'bg-gray-150 text-gray-800 border-gray-300'
                                }`}>
                                  {status.toUpperCase()}
                                </span>
                              </div>
                              <h4 className="text-sm font-black text-gray-950 mt-1.5 leading-snug">{evt.judul}</h4>
                              <p className="text-xs text-gray-700 mt-1 font-semibold">📍 {evt.tempat}</p>
                              
                              <button
                                onClick={() => {
                                  setActiveTab('agenda');
                                  setActiveAccordion(evt.id);
                                }}
                                className="text-xs text-emerald-800 font-black hover:underline mt-2 flex items-center gap-0.5 cursor-pointer"
                              >
                                Buka Koordinasi &amp; Berkas
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* 5. Quick Contacts Shortcut */}
                <div className="bg-slate-100 border-2 border-gray-300 p-3.5 rounded-2xl space-y-2">
                  <p className="text-xs font-black text-gray-950 uppercase tracking-wide">Hubungi Ajudan Utama</p>
                  <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-gray-150">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs text-brand-dark">
                        AS
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-800">Ahmad Sodikin</p>
                        <p className="text-[9px] text-gray-500">Ajudan Pribadi Utama</p>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <a href="tel:+62811234567" className="p-1.5 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition">
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                      <button 
                        onClick={() => {
                          const contact = pejabatList.find(p => p.nama.includes('Ahmad Sodikin')) || pejabatList[1];
                          setActiveTab('profile');
                          setWaSimulateContact(contact);
                        }}
                        className="px-2.5 py-1 bg-sky-50 text-sky-700 hover:bg-sky-100 font-bold rounded-lg text-[10px] transition"
                      >
                        Chat WA
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* TAB 2: DETAILED AGENDA VIEW */}
            {activeTab === 'agenda' && (
              <div className="space-y-4 animate-fade-in">
                
                {/* Search & Filters */}
                <div className="space-y-2.5">
                  <div className="relative">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Cari agenda dinas..."
                      value={agendaSearch}
                      onChange={(e) => setAgendaSearch(e.target.value)}
                      className="w-full pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                    />
                    {agendaSearch && (
                      <button 
                        onClick={() => setAgendaSearch('')}
                        className="absolute right-3 top-2 text-xs font-bold text-gray-400 hover:text-gray-600"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  {/* Filter Pills */}
                  <div 
                    onMouseDown={handleDragScroll}
                    onMouseLeave={handleDragScroll}
                    onMouseUp={handleDragScroll}
                    onMouseMove={handleDragScroll}
                    className="flex gap-2 overflow-x-auto pb-1 scrollbar-none cursor-grab active:cursor-grabbing select-none"
                  >
                    {(['Semua', 'VVIP', 'Hari Ini'] as const).map((pill) => (
                      <button
                        key={pill}
                        onClick={() => setAgendaFilter(pill)}
                        className={`px-3 py-2.5 rounded-xl text-xs font-black uppercase tracking-wide border-2 transition-all shrink-0 cursor-pointer ${
                          agendaFilter === pill 
                            ? 'bg-gray-950 text-white border-gray-950' 
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                        }`}
                      >
                        {pill === 'VVIP' ? '🌟 PRIORITAS VVIP' : pill === 'Semua' ? '📂 SEMUA AGENDA' : '📅 HARI INI'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Agenda List Container - Responsive, Scrollable Table Layout */}
                <div className="w-full">
                  <div className="overflow-x-auto border border-gray-200 rounded-xl bg-white shadow-xs">
                    <table className="min-w-[480px] w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-[#122c54] text-white border-b border-gray-200 font-bold text-[10px] uppercase tracking-wider font-sans">
                          <th className="py-2.5 px-3">Agenda / Acara</th>
                          <th className="py-2.5 px-3 w-20">Waktu</th>
                          <th className="py-2.5 px-3 w-20 text-center">Status</th>
                          <th className="py-2.5 px-3 w-16 text-center">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-150 text-slate-800 font-semibold">
                        {(() => {
                          const filtered = myAgendas.filter(evt => {
                            const matchesSearch = evt.judul.toLowerCase().includes(agendaSearch.toLowerCase()) || 
                                                  evt.tempat.toLowerCase().includes(agendaSearch.toLowerCase());
                            const matchesFilter = agendaFilter === 'Semua' ? true :
                                                  agendaFilter === 'VVIP' ? evt.prioritas === 'Tinggi' :
                                                  evt.tanggal === todayStr;
                            return matchesSearch && matchesFilter;
                          });

                          if (filtered.length === 0) {
                            return (
                              <tr>
                                <td colSpan={4} className="py-8 text-center text-gray-400 italic font-medium">
                                  Tidak menemukan agenda yang cocok.
                                </td>
                              </tr>
                            );
                          }

                          return filtered.map((evt, idx) => {
                            const myStatus = evt.kehadiran[currentLeaderId] || 'Menunggu';
                            const isAccordionOpen = activeAccordion === evt.id;

                            return (
                              <React.Fragment key={evt.id}>
                                <tr className="hover:bg-slate-50/50 transition-colors">
                                  {/* Agenda Column */}
                                  <td className="py-2.5 px-3">
                                    <div className="flex flex-col gap-1">
                                      <span className="font-extrabold text-xs text-slate-900 leading-tight block">
                                        {evt.judul}
                                      </span>
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        <span className="px-1.5 py-0.2 bg-blue-950 text-white text-[8px] font-bold rounded">
                                          {evt.kategori}
                                        </span>
                                        <span className="text-[9px] text-gray-500 truncate max-w-[150px]" title={evt.tempat}>
                                          📍 {evt.tempat.split(',')[0]}
                                        </span>
                                      </div>
                                    </div>
                                  </td>
                                  
                                  {/* Waktu Column */}
                                  <td className="py-2.5 px-3 text-[10px] font-bold text-gray-700 whitespace-nowrap">
                                    <div>{evt.jam} WIB</div>
                                    <div className="text-[8px] text-gray-400 font-mono">
                                      {evt.tanggal === todayStr ? 'Hari Ini' : evt.tanggal}
                                    </div>
                                  </td>

                                  {/* Status Column */}
                                  <td className="py-2.5 px-3 text-center">
                                    <span className={`inline-block px-2 py-0.5 text-[8.5px] font-bold rounded border shadow-3xs ${getStatusBadgeClass(myStatus)}`}>
                                      {myStatus === 'Menunggu' ? '⌛ TUNDA' : myStatus.toUpperCase()}
                                    </span>
                                  </td>

                                  {/* Actions Column */}
                                  <td className="py-2.5 px-3 text-center">
                                    <button
                                      type="button"
                                      onClick={() => setActiveAccordion(isAccordionOpen ? null : evt.id)}
                                      className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-brand-gold font-bold text-[9px] rounded transition-all select-none cursor-pointer"
                                    >
                                      {isAccordionOpen ? 'TUTUP' : 'KELOLA'}
                                    </button>
                                  </td>
                                </tr>

                                {/* Expandable Details Row inside Table */}
                                {isAccordionOpen && (
                                  <tr className="bg-slate-50/60">
                                    <td colSpan={4} className="p-3 border-b border-gray-200">
                                      <div className="space-y-3.5 text-xs text-gray-800">
                                        
                                        {/* Info Box */}
                                        <div className="bg-white p-2.5 rounded-lg border border-gray-250/60 shadow-3xs space-y-1">
                                          <div className="flex justify-between items-center text-[10px]">
                                            <span className="text-gray-500 font-bold">Klasifikasi Acara:</span>
                                            <span className="font-extrabold text-gray-900">{evt.status}</span>
                                          </div>
                                          <div className="flex justify-between items-center text-[10px]">
                                            <span className="text-gray-500 font-bold">Dresscode Pakaian:</span>
                                            <span className="font-extrabold text-gray-950">{evt.dresscode || 'PSL / Batik Sutera'}</span>
                                          </div>
                                          <div className="flex justify-between items-center text-[10px]">
                                            <span className="text-gray-500 font-bold">Estimasi Peserta:</span>
                                            <span className="font-extrabold text-gray-950">{evt.estimasiPeserta || 100} Orang</span>
                                          </div>
                                          <div className="flex justify-between items-center text-[10px]">
                                            <span className="text-gray-500 font-bold">PIC Protokol:</span>
                                            <span className="font-extrabold text-gray-950">{evt.pic || 'Adpim'}</span>
                                          </div>
                                        </div>

                                        {/* Presence Update Quick Actions */}
                                        <div className="bg-white p-2.5 rounded-lg border border-gray-200 space-y-1">
                                          <span className="text-[8px] font-extrabold text-gray-400 uppercase tracking-widest block font-mono">Ubah Kehadiran</span>
                                          <div className="grid grid-cols-5 gap-1">
                                            <button
                                              type="button"
                                              onClick={() => onUpdatePresence(evt.id, currentLeaderId, 'Hadir')}
                                              className={`py-1.5 rounded-md font-bold text-[8px] border transition-all cursor-pointer flex flex-col items-center justify-center ${
                                                myStatus === 'Hadir' 
                                                  ? 'bg-blue-600 text-white border-blue-700' 
                                                  : 'bg-blue-50/50 text-blue-800 border-blue-100 hover:bg-blue-100'
                                              }`}
                                            >
                                              ✓ HADIR
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => onUpdatePresence(evt.id, currentLeaderId, 'OTW')}
                                              className={`py-1.5 rounded-md font-bold text-[8px] border transition-all cursor-pointer flex flex-col items-center justify-center ${
                                                myStatus === 'OTW' 
                                                  ? 'bg-sky-600 text-white border-sky-700' 
                                                  : 'bg-sky-50/50 text-sky-800 border-sky-100 hover:bg-sky-100'
                                              }`}
                                            >
                                              🚗 OTW
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => onUpdatePresence(evt.id, currentLeaderId, 'Tunda')}
                                              className={`py-1.5 rounded-md font-bold text-[8px] border transition-all cursor-pointer flex flex-col items-center justify-center ${
                                                myStatus === 'Tunda' 
                                                  ? 'bg-amber-600 text-white border-amber-700' 
                                                  : 'bg-amber-50/50 text-amber-800 border-amber-100 hover:bg-amber-100'
                                              }`}
                                            >
                                              ⌛ TUNDA
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setMobileDelegationNama('');
                                                setMobileDelegationNoHP('');
                                                setMobileDelegationAlasan('');
                                                setMobileDelegationFormId(evt.id);
                                              }}
                                              className={`py-1.5 rounded-md font-bold text-[8px] border transition-all cursor-pointer flex flex-col items-center justify-center ${
                                                myStatus === 'Diwakilkan' 
                                                  ? 'bg-purple-600 text-white border-purple-700' 
                                                  : 'bg-purple-50/50 text-purple-800 border-purple-100 hover:bg-purple-100'
                                              }`}
                                            >
                                              👤 WAKIL
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => onUpdatePresence(evt.id, currentLeaderId, 'Batal')}
                                              className={`py-1.5 rounded-md font-bold text-[8px] border transition-all cursor-pointer flex flex-col items-center justify-center ${
                                                myStatus === 'Batal' 
                                                  ? 'bg-rose-600 text-white border-rose-700' 
                                                  : 'bg-rose-50/50 text-rose-800 border-rose-100 hover:bg-rose-100'
                                              }`}
                                            >
                                              ✕ BATAL
                                            </button>
                                          </div>
                                        </div>

                                        {/* Attached Docs */}
                                        <div className="space-y-1 bg-white p-2.5 rounded-lg border border-gray-200">
                                          <span className="text-[8px] font-extrabold text-brand-medium/90 uppercase tracking-widest block font-mono">Berkas Lampiran Khusus</span>
                                          <div className="space-y-1">
                                            {evt.dokumenIds.length === 0 ? (
                                              <p className="text-[9px] text-gray-400 italic">Belum ada berkas terlampir</p>
                                            ) : (
                                              documents
                                                .filter(doc => evt.dokumenIds.includes(doc.id))
                                                .map(doc => (
                                                  <div key={doc.id} className="p-1.5 bg-slate-50 border border-gray-200 rounded-md flex items-center justify-between gap-1">
                                                    <div className="flex items-center gap-1 min-w-0">
                                                      <FileText className="w-3 h-3 text-brand-gold shrink-0" />
                                                      <p className="text-[9px] font-bold text-gray-800 truncate leading-tight">{doc.name}</p>
                                                    </div>
                                                    <button 
                                                      type="button"
                                                      onClick={() => alert(`[Unduh Berkas] Berhasil mengunduh dokumen: ${doc.name}`)}
                                                      className="p-1 rounded bg-brand-medium/10 hover:bg-brand-medium/20 text-brand-medium transition shrink-0 cursor-pointer"
                                                    >
                                                      <Download className="w-2.5 h-2.5" />
                                                    </button>
                                                  </div>
                                                ))
                                            )}
                                          </div>
                                        </div>

                                        {/* Chat Threads */}
                                        <div className="space-y-1.5 bg-white p-2.5 rounded-lg border border-gray-200">
                                          <span className="text-[8px] font-extrabold text-brand-medium/90 uppercase tracking-widest block font-mono">Saluran Komunikasi Chat</span>
                                          <div className="h-32 overflow-y-auto border border-gray-100 bg-slate-50/70 rounded-lg p-2.5 space-y-2">
                                            {evt.chat.map((msg) => {
                                              const isMe = msg.senderName === currentLeader.nama;
                                              return (
                                                <div key={msg.id} className={`flex flex-col max-w-[85%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}>
                                                  <span className="text-[7px] font-bold text-gray-500 mb-0.5 font-mono">{msg.senderName} ({msg.senderRole})</span>
                                                  <div className={`p-1.5 rounded-lg text-[9px] leading-relaxed ${isMe ? 'bg-brand-medium text-white' : msg.senderRole === 'Sistem' ? 'bg-amber-100 text-amber-900 border border-amber-200' : 'bg-white text-gray-800 border border-gray-200 shadow-3xs'}`}>
                                                    {msg.message}
                                                  </div>
                                                </div>
                                              );
                                            })}
                                            <div ref={el => chatEndRefs.current[evt.id] = el} />
                                          </div>
                                          <div className="flex gap-1">
                                            <input
                                              type="text"
                                              placeholder="Ketik koordinasi protokol..."
                                              value={chatInputs[evt.id] || ''}
                                              onChange={(e) => setChatInputs(prev => ({ ...prev, [evt.id]: e.target.value }))}
                                              onKeyDown={(e) => e.key === 'Enter' && handleSendChat(evt.id)}
                                              className="flex-1 px-2.5 py-1 bg-slate-50 border border-gray-200 rounded-md text-[9px] text-gray-800 focus:outline-none focus:bg-white"
                                            />
                                            <button
                                              type="button"
                                              onClick={() => handleSendChat(evt.id)}
                                              className="p-1 bg-brand-medium text-white rounded-md hover:bg-brand-dark transition cursor-pointer"
                                            >
                                              <SendHorizontal className="w-3 h-3 text-brand-gold" />
                                            </button>
                                          </div>
                                        </div>

                                      </div>
                                    </td>
                                  </tr>
                                )}
                              </React.Fragment>
                            );
                          });
                        })()}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: DOCUMENTS LIST VIEW */}
            {activeTab === 'documents' && (
              <div className="space-y-4 animate-fade-in">
                
                {/* Search & Filter Options */}
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Cari berkas laporan / rundown..."
                      value={docSearch}
                      onChange={(e) => setDocSearch(e.target.value)}
                      className="w-full pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                    />
                    {docSearch && (
                      <button onClick={() => setDocSearch('')} className="absolute right-3 top-2 text-xs text-gray-400">✕</button>
                    )}
                  </div>

                  <div 
                    onMouseDown={handleDragScroll}
                    onMouseLeave={handleDragScroll}
                    onMouseUp={handleDragScroll}
                    onMouseMove={handleDragScroll}
                    className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none cursor-grab active:cursor-grabbing select-none"
                  >
                    {['Semua', 'Rundown', 'Lampiran', 'Sambutan', 'Notulensi'].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setDocCategoryFilter(cat)}
                        className={`px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase border transition-all ${
                          docCategoryFilter === cat 
                            ? 'bg-brand-medium text-white border-brand-dark' 
                            : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Documents List */}
                <div className="space-y-2">
                  {documents
                    .filter(doc => {
                      const matchesSearch = doc.name.toLowerCase().includes(docSearch.toLowerCase()) || 
                                            doc.type.toLowerCase().includes(docSearch.toLowerCase());
                      const matchesCategory = docCategoryFilter === 'Semua' ? true : doc.type === docCategoryFilter;
                      return matchesSearch && matchesCategory;
                    })
                    .map(doc => (
                      <div key={doc.id} className="bg-white p-3.5 rounded-2xl border border-gray-150 shadow-3xs flex items-center justify-between gap-3 hover:border-brand-medium/20 transition-all">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
                            <FileText className="w-4.5 h-4.5" />
                          </div>
                          <div className="min-w-0">
                            <h5 className="text-[11px] font-extrabold text-gray-800 truncate leading-tight">{doc.name}</h5>
                            <p className="text-[8px] text-gray-400 font-mono mt-0.5 uppercase tracking-wide">
                              📂 {doc.type} • {doc.size} • {doc.uploadedAt}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => alert(`[Simulasi Download] File "${doc.name}" telah disimpan ke folder Unduhan Anda.`)}
                          className="p-1.5 bg-brand-medium/10 text-brand-medium rounded-lg hover:bg-brand-medium/20 transition cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                </div>

              </div>
            )}

            {/* TAB 4: UNIFIED PROFIL, SECURITY & CONTACT SETTINGS */}
            {activeTab === 'profile' && (
              <div className="space-y-4 animate-fade-in">
                
                {/* Governor digital profile card */}
                <div className="bg-white p-4.5 rounded-2xl border border-gray-250 shadow-3xs text-center space-y-3">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-amber-400 to-brand-gold text-brand-dark mx-auto flex items-center justify-center font-black text-lg shadow-sm border border-white">
                    {currentLeader.inisial}
                  </div>
                  <div>
                    <h4 className="font-sans font-black text-sm text-gray-950 leading-tight">{currentLeader.nama}</h4>
                    <p className="text-[10px] text-gray-500 font-extrabold font-mono mt-0.5">NIP: {currentLeader.nip}</p>
                    <span className="mt-1 px-3 py-0.5 bg-blue-50 text-blue-800 text-[9px] font-extrabold rounded-full inline-block border border-blue-150">
                      Golongan {currentLeader.golongan}
                    </span>
                  </div>
                </div>

                {/* Live Contacts Sub-panel */}
                <div className="bg-white p-4.5 rounded-2xl border border-gray-250 shadow-3xs space-y-3">
                  <div className="flex justify-between items-center border-b border-gray-150 pb-2">
                    <h5 className="text-xs font-sans font-black text-brand-dark flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-brand-gold" />
                      Kontak Protokol &amp; Ajudan
                    </h5>
                    <span className="text-[8px] font-extrabold text-white bg-brand-medium px-1.5 py-0.5 rounded uppercase tracking-wider">SIAP HUBUNGI</span>
                  </div>

                  {/* Search box for contacts */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Cari ajudan / staf protokol..."
                      value={contactSearch}
                      onChange={(e) => setContactSearch(e.target.value)}
                      className="w-full pl-8.5 pr-8 py-2 bg-slate-50 border border-gray-200 rounded-xl text-[11px] text-gray-900 font-extrabold focus:outline-none focus:ring-1 focus:ring-brand-medium"
                    />
                    {contactSearch && (
                      <button onClick={() => setContactSearch('')} className="absolute right-3 top-2 text-xs text-gray-400">✕</button>
                    )}
                  </div>

                  <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                    {pejabatList
                      .filter(p => p.nama.toLowerCase().includes(contactSearch.toLowerCase()) || p.jabatan.toLowerCase().includes(contactSearch.toLowerCase()))
                      .map(pjb => (
                        <div key={pjb.id} className="bg-slate-50 p-2.5 rounded-xl border border-gray-150 flex items-center justify-between gap-3 hover:border-brand-medium/20 transition">
                          <div className="min-w-0">
                            <h5 className="text-[11px] font-black text-gray-900 leading-tight truncate">{pjb.nama}</h5>
                            <p className="text-[9px] text-gray-500 font-bold truncate">{pjb.jabatan}</p>
                          </div>

                          <div className="flex gap-1 shrink-0">
                            <a 
                              href={`tel:${pjb.noHP || '+62811'}`} 
                              className="p-1.5 bg-blue-50 text-blue-800 rounded-lg hover:bg-blue-100 transition border border-blue-200"
                              title="Telepon Langsung"
                            >
                              <Phone className="w-3 h-3" />
                            </a>
                            
                            <button
                              type="button"
                              onClick={() => setWaSimulateContact(pjb)}
                              className="px-2 py-1 bg-sky-50 text-sky-800 hover:bg-sky-100 font-extrabold rounded-lg text-[9px] transition border border-sky-150 cursor-pointer"
                            >
                              WA
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Password Form Sub-panel */}
                <div className="bg-white p-4.5 rounded-2xl border border-gray-250 shadow-3xs space-y-3">
                  <h5 className="text-xs font-sans font-black text-blue-950 flex items-center gap-1.5 border-b border-gray-150 pb-2">
                    <Key className="w-4 h-4 text-brand-gold" />
                    Ubah Sandi Akun
                  </h5>

                  {passwordSuccess ? (
                    <div className="p-3 bg-blue-50 rounded-xl text-center space-y-1 border border-blue-150">
                      <p className="text-[10px] text-blue-800 font-black">Kata sandi diperbarui!</p>
                      <button 
                        onClick={() => {
                          setPasswordSuccess(false);
                          setCurrentPassword('');
                          setNewPassword('');
                        }}
                        className="text-[9px] text-brand-medium hover:underline font-extrabold"
                      >
                        Ubah Kembali
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5 text-[11px]">
                      <div>
                        <label className="block text-[8px] font-extrabold text-gray-400 uppercase tracking-widest font-mono mb-1">Sandi Saat Ini</label>
                        <input
                          type="password"
                          placeholder="Sandi lama..."
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="w-full px-3 py-1.5 bg-slate-50 border border-gray-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-medium"
                        />
                      </div>

                      <div>
                        <label className="block text-[8px] font-extrabold text-gray-400 uppercase tracking-widest font-mono mb-1">Sandi Baru</label>
                        <input
                          type="password"
                          placeholder="Sandi baru..."
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full px-3 py-1.5 bg-slate-50 border border-gray-200 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-medium"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (currentPassword && newPassword) {
                            setPasswordSuccess(true);
                          } else {
                            alert('Silakan lengkapi kolom kata sandi!');
                          }
                        }}
                        className="w-full py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-[10px] font-extrabold transition shadow-3xs cursor-pointer"
                      >
                        Simpan Sandi Baru
                      </button>
                    </div>
                  )}
                </div>

                {/* Log Out Button */}
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full py-2.5 bg-red-50 hover:bg-red-100 text-red-700 hover:text-red-800 border border-red-200 rounded-xl font-black text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow-3xs"
                >
                  <LogOut className="w-4 h-4" />
                  KELUAR PROTOKOL
                </button>

                {/* Secure Session Info */}
                <div className="p-3 bg-blue-50/40 border border-blue-100 rounded-xl flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[9px] font-black text-blue-950">Aplikasi Terdaftar &amp; Aman</p>
                    <p className="text-[8px] text-blue-700 leading-normal font-bold">Sektor pertukaran data terenkripsi penuh.</p>
                  </div>
                </div>

              </div>
            )}

          </div>

          {/* --- BOTTOM INTERACTIVE STICKY TAB BAR (STRICT GRID ALIGNMENT) --- */}
          <div className="bg-white border-t border-gray-200 shrink-0 z-10 rounded-b-[24px] sm:rounded-b-[32px] overflow-hidden">
            <div className="grid grid-cols-4 w-full">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('dashboard');
                  setActiveAccordion(null);
                }}
                className={`py-3 flex flex-col items-center justify-center gap-1 transition-all ${
                  activeTab === 'dashboard' ? 'bg-slate-50 text-gray-950 font-black' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                <Home className="w-5 h-5 shrink-0" />
                <span className="text-[10px] font-extrabold tracking-tight">Beranda</span>
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setActiveTab('agenda');
                  setAgendaSearch('');
                }}
                className={`py-3 flex flex-col items-center justify-center gap-1 transition-all relative ${
                  activeTab === 'agenda' ? 'bg-slate-50 text-gray-950 font-black' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                <Calendar className="w-5 h-5 shrink-0" />
                <span className="text-[10px] font-extrabold tracking-tight">Agenda</span>
                {pendingAgendas.length > 0 && (
                  <span className="absolute top-2.5 right-6 w-2 h-2 bg-red-600 rounded-full animate-ping" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('documents');
                  setDocSearch('');
                  setDocCategoryFilter('Semua');
                }}
                className={`py-3 flex flex-col items-center justify-center gap-1 transition-all ${
                  activeTab === 'documents' ? 'bg-slate-50 text-gray-950 font-black' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                <FileText className="w-5 h-5 shrink-0" />
                <span className="text-[10px] font-extrabold tracking-tight">Berkas</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('profile');
                  setContactSearch('');
                }}
                className={`py-3 flex flex-col items-center justify-center gap-1 transition-all ${
                  activeTab === 'profile' ? 'bg-slate-50 text-gray-950 font-black' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                <Settings className="w-5 h-5 shrink-0" />
                <span className="text-[10px] font-extrabold tracking-tight">Profil</span>
              </button>
            </div>
          </div>

          {/* Bottom Home Indicator Bar */}
          <div className="bg-white py-1.5 flex justify-center shrink-0 border-t border-slate-100">
            <div className="w-20 h-1 bg-gray-300 rounded-full" />
          </div>

        </div>
      </div>

      {/* --- FLOATING & SIMULATION MODALS --- */}

      {/* 1. Map GPS Simulator Modal */}
      {selectedMapAgenda && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl border border-brand-medium/20 animate-fade-in">
            <div className="bg-brand-dark p-3.5 text-white flex justify-between items-center">
              <span className="text-xs font-bold font-mono">Peta Lokasi Kegiatan</span>
              <button 
                type="button" 
                onClick={() => setSelectedMapAgenda(null)}
                className="text-gray-300 hover:text-white font-bold text-xs"
              >
                ✕
              </button>
            </div>
            <div className="p-4 space-y-3 text-xs">
              <p className="text-xs font-bold text-gray-800 leading-tight">{selectedMapAgenda.judul}</p>
              <p className="text-[11px] text-gray-500">📍 {selectedMapAgenda.tempat}</p>
              
              {/* Simulated Map Graphic */}
              <div className="w-full h-44 bg-[#e8ece9] rounded-xl border border-gray-200 relative overflow-hidden flex flex-col justify-between p-3">
                <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#ccc_1px,transparent_1px)] [background-size:16px_16px]" />
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-brand-medium/20 animate-ping absolute" />
                  <div className="w-6 h-6 rounded-full bg-red-600 border-2 border-white flex items-center justify-center text-white text-xs font-bold shadow relative z-10">
                    📍
                  </div>
                </div>
                {/* Simulated streets lines decoration */}
                <div className="absolute h-[1px] w-full bg-white top-1/3 left-0 transform rotate-12" />
                <div className="absolute h-[1px] w-full bg-white top-2/3 left-0 transform -rotate-6" />
                <div className="absolute w-[1px] h-full bg-white left-1/3 top-0" />
                
                <span className="text-[9px] font-mono text-gray-400 z-10">GPS: {selectedMapAgenda.koordinat}</span>
                <span className="text-[8px] bg-brand-dark/95 text-brand-gold self-end px-2 py-0.5 rounded-full z-10 font-bold font-mono shadow-3xs">
                  Sistem Koordinat Satelit Aktif
                </span>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => alert(`[Maps] Membuka Google Maps untuk rute navigasi ke koordinat GPS ${selectedMapAgenda.koordinat}`)}
                  className="w-full py-2 bg-brand-medium hover:bg-brand-dark text-white rounded-lg text-xs font-bold shadow transition cursor-pointer"
                >
                  Buka Rute Navigasi Real GPS
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Interactive WhatsApp Simulator Chat Drawer */}
      {waSimulateContact && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-[#e5ddd5] rounded-2xl w-full max-w-sm h-[500px] shadow-2xl border border-gray-300 animate-fade-in flex flex-col overflow-hidden">
            
            {/* Header WA Bar */}
            <div className="bg-[#075e54] p-3 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold text-xs text-white border border-white/20">
                  {waSimulateContact.inisial}
                </div>
                <div>
                  <h4 className="text-xs font-bold leading-tight">{waSimulateContact.nama}</h4>
                  <p className="text-[8px] text-teal-100 font-mono">aktif • ajudan/protokoler</p>
                </div>
              </div>
              <button 
                type="button" 
                onClick={() => setWaSimulateContact(null)}
                className="text-white hover:text-teal-200 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            {/* WA Messages History Panel */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              <div className="text-center">
                <span className="text-[8px] bg-white/85 text-gray-500 px-2 py-0.5 rounded shadow-3xs font-mono uppercase">Hari ini</span>
              </div>

              {/* Initial welcome WhatsApp message */}
              <div className="mr-auto items-start max-w-[85%] flex flex-col">
                <div className="p-2.5 rounded-lg bg-white text-gray-800 text-[10px] leading-relaxed shadow-3xs">
                  Selamat datang di layanan komunikasi cepat ajudan. Ada instruksi khusus untuk kami tindaklanjuti, Bapak Gubernur?
                </div>
                <span className="text-[7px] text-gray-500 mt-0.5 ml-1 font-mono">08:00 WIB</span>
              </div>

              {/* Custom Chat states */}
              {(waChatHistory[waSimulateContact.id] || []).map((msg, i) => (
                <div 
                  key={i} 
                  className={`max-w-[85%] flex flex-col ${msg.isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                >
                  <div className={`p-2.5 rounded-lg text-[10px] leading-relaxed shadow-3xs ${
                    msg.isMe ? 'bg-[#dcf8c6] text-gray-900' : 'bg-white text-gray-900'
                  }`}>
                    {msg.text}
                  </div>
                  <span className="text-[7px] text-gray-500 mt-0.5 font-mono">{msg.time}</span>
                </div>
              ))}
            </div>

            {/* WA Message input bar */}
            <div className="bg-[#f0f0f0] p-2 flex gap-1.5 border-t border-gray-200 shrink-0">
              <input
                type="text"
                placeholder="Ketik instruksi WhatsApp..."
                value={waMessageText}
                onChange={(e) => setWaMessageText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendWaMessage()}
                className="flex-1 px-3 py-2 bg-white rounded-full text-[10.5px] border border-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
              <button
                type="button"
                onClick={handleSendWaMessage}
                className="p-2 bg-blue-700 text-white rounded-full hover:bg-blue-800 transition shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 text-[#d4af37]" />
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 3. Mobile Delegation Modal */}
      {mobileDelegationFormId && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl border border-brand-medium/20 animate-fade-in overflow-hidden">
            <div className="bg-blue-900 p-4 text-white flex justify-between items-center border-b border-brand-gold/20">
              <div className="flex items-center gap-2">
                <span className="text-sm">👥</span>
                <h3 className="font-serif font-bold text-xs text-brand-gold">Form Delegasi Mandat Dinas</h3>
              </div>
              <button 
                type="button" 
                onClick={() => setMobileDelegationFormId(null)} 
                className="text-gray-300 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form 
              onSubmit={(e) => {
                e.preventDefault();
                onUpdatePresence(mobileDelegationFormId, currentLeaderId, 'Diwakilkan', {
                  namaDelegasi: mobileDelegationNama,
                  jabatanDelegasi: mobileDelegationJabatan,
                  noHPDelegasi: mobileDelegationNoHP,
                  digantiNama: currentLeader.nama,
                  alasan: mobileDelegationAlasan
                });
                setMobileDelegationFormId(null);
                alert('Mandat kehadiran didelegasikan! Notifikasi WhatsApp otomatis dikirim ke Ajudan & Pejabat Pengganti.');
              }} 
              className="p-4 space-y-3.5 bg-gray-50/50 text-xs"
            >
              <div>
                <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-1">Nama Pejabat Penerima Mandat</label>
                <input
                  type="text"
                  required
                  placeholder="Nama lengkap pejabat pengganti..."
                  value={mobileDelegationNama}
                  onChange={(e) => setMobileDelegationNama(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-1">Jabatan Pengganti</label>
                <input
                  type="text"
                  required
                  placeholder="Jabatan (contoh: Kepala Dinas / Kabid)..."
                  value={mobileDelegationJabatan}
                  onChange={(e) => setMobileDelegationJabatan(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-1">Nomor Kontak WhatsApp Pengganti</label>
                <input
                  type="text"
                  required
                  placeholder="contoh: +62811..."
                  value={mobileDelegationNoHP}
                  onChange={(e) => setMobileDelegationNoHP(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-1">Catatan Instansi / Alasan Berhalangan</label>
                <textarea
                  placeholder="Ketik keterangan alasan delegasi..."
                  rows={2}
                  value={mobileDelegationAlasan}
                  onChange={(e) => setMobileDelegationAlasan(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-600 resize-none"
                />
              </div>

              <div className="pt-1 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setMobileDelegationFormId(null)}
                  className="px-3.5 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold rounded-lg transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-lg shadow transition"
                >
                  Kirim Mandat
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Detail Profile Pejabat Modal (Read-Only) */}
      {viewingPejabatDetail && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-brand-medium/20 animate-fade-in overflow-hidden">
            
            {/* Header */}
            <div className="bg-brand-dark p-5 text-white flex justify-between items-center border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-white font-extrabold text-sm">
                  {viewingPejabatDetail.inisial}
                </div>
                <div>
                  <span className="text-[9px] font-bold text-brand-medium font-mono uppercase tracking-wider block">{viewingPejabatDetail.id}</span>
                  <h3 className="font-serif font-bold text-sm leading-tight">Detail Profil Pejabat</h3>
                </div>
              </div>
              <button 
                type="button" 
                onClick={() => setViewingPejabatDetail(null)} 
                className="text-gray-300 hover:text-white font-bold p-1 hover:bg-white/10 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4 bg-gray-50/50 max-h-[60vh] overflow-y-auto text-xs">
              
              {/* Primary Profile Card */}
              <div className="bg-white p-4 rounded-xl border border-gray-150 shadow-3xs space-y-2.5">
                <div>
                  <span className="text-[8px] font-extrabold text-gray-400 uppercase tracking-widest block font-mono">Nama Lengkap</span>
                  <p className="text-[13px] font-bold text-gray-800">{viewingPejabatDetail.nama}</p>
                </div>
                <div>
                  <span className="text-[8px] font-extrabold text-gray-400 uppercase tracking-widest block font-mono">Jabatan Resmi</span>
                  <p className="text-xs font-semibold text-brand-medium">{viewingPejabatDetail.jabatan}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100">
                  <div>
                    <span className="text-[8px] font-extrabold text-gray-400 uppercase tracking-widest block font-mono">NIP</span>
                    <p className="font-mono text-gray-700 font-bold">{viewingPejabatDetail.nip}</p>
                  </div>
                  <div>
                    <span className="text-[8px] font-extrabold text-gray-400 uppercase tracking-widest block font-mono">Golongan / Ruang</span>
                    <p className="text-gray-700 font-bold">{viewingPejabatDetail.golongan}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100">
                  <div>
                    <span className="text-[8px] font-extrabold text-gray-400 uppercase tracking-widest block font-mono">Status Keaktifan</span>
                    <span className="inline-flex items-center gap-1 mt-0.5 text-[9px] font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full border border-blue-100">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block" />
                      {viewingPejabatDetail.status.toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[8px] font-extrabold text-gray-400 uppercase tracking-widest block font-mono">No WhatsApp</span>
                    <p className="font-mono text-gray-700 font-bold">{viewingPejabatDetail.noHP}</p>
                  </div>
                </div>
              </div>

              {/* Riwayat Mutasi Timeline */}
              <div className="space-y-2">
                <span className="text-[9px] font-extrabold text-brand-medium uppercase tracking-widest block font-mono">Riwayat Mutasi & Karir</span>
                <div className="space-y-2">
                  {viewingPejabatDetail.riwayatJabatan && viewingPejabatDetail.riwayatJabatan.length > 0 ? (
                    viewingPejabatDetail.riwayatJabatan.map((r, i) => (
                      <div key={i} className="p-3 bg-white rounded-xl border border-gray-200 flex items-start gap-2.5 shadow-3xs">
                        <div className="w-5 h-5 rounded-full bg-brand-medium/10 flex items-center justify-center text-brand-medium text-[9px] font-bold shrink-0 mt-0.5">
                          {i + 1}
                        </div>
                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex justify-between items-center gap-2">
                            <span className="font-mono text-[9px] text-brand-medium font-bold">{r.tanggal}</span>
                            <span className="text-[8px] bg-brand-gold/20 text-brand-dark px-1.5 py-0.2 rounded font-semibold font-mono">SK Resmi</span>
                          </div>
                          <p className="text-gray-400 text-[10px]">Dari: <span className="text-gray-600 font-medium line-through">{r.dari}</span></p>
                          <p className="text-gray-800 font-bold leading-tight">Ke: {r.ke}</p>
                          {r.keterangan && (
                            <p className="text-[9px] text-gray-500 italic mt-0.5 bg-gray-50 p-1 rounded">" {r.keterangan} "</p>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-[10px] text-gray-400 italic text-center py-2">Belum ada riwayat tercatat</p>
                  )}
                </div>
              </div>

            </div>

            {/* Footer */}
            <div className="p-4 bg-white border-t border-gray-150 flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setWaSimulateContact(viewingPejabatDetail);
                  setActiveTab('profile');
                  setViewingPejabatDetail(null);
                }}
                className="px-4 py-2 bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold text-xs rounded-xl transition flex items-center gap-1 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Kirim Pesan WA
              </button>
              <button
                type="button"
                onClick={() => setViewingPejabatDetail(null)}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Tutup
              </button>
            </div>

          </div>
        </div>
      )}

      </div>
    </div>
  );
}
