import React, { useState, useRef, useEffect } from 'react';
import { 
  Calendar, Users, FileText, LayoutDashboard, Shield, LogOut, Search, 
  Plus, AlertTriangle, MessageSquare, Download, MapPin, Clock, X, Check, CheckCircle2, Trash, ExternalLink, Briefcase, ChevronDown, ChevronUp, BellRing, Volume2, VolumeX, Send,
  GitFork, Award, FileCode, BookOpen, ShieldAlert, FileSignature, Menu, Building, ScrollText
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { Agenda, Pejabat, Document, StatusKehadiran, DelegasiDetail, NotulensiHasil } from '../types';

interface ProtokolerPanelProps {
  agendas: Agenda[];
  pejabatList: Pejabat[];
  documents: Document[];
  onAddAgenda: (newAgenda: Agenda) => void;
  onUpdateAgenda: (updatedAgenda: Agenda) => void;
  onDeleteAgenda: (agendaId: string) => void;
  onAddPejabat: (newPejabat: Pejabat) => void;
  onUpdatePejabat: (updatedPejabat: Pejabat) => void;
  onDeletePejabat: (pejabatId: string) => void;
  onAddDocument: (newDoc: Document) => void;
  onDeleteDocument: (docId: string) => void;
  onUpdatePresence: (agendaId: string, pejabatId: string, status: StatusKehadiran, delegasi?: DelegasiDetail) => void;
  onSaveNotulensi: (agendaId: string, notulensi: NotulensiHasil, attachedDoc?: Document) => void;
  onSendMessage: (agendaId: string, message: string, senderName: string, senderRole: 'Protokoler' | 'Pimpinan' | 'Ajudan' | 'Sistem') => void;
  onLogout: () => void;
  sirenMuted: boolean;
  onToggleMuteSiren: () => void;
  emergencyActive: boolean;
}

export default function ProtokolerPanel({
  agendas,
  pejabatList,
  documents,
  onAddAgenda,
  onUpdateAgenda,
  onDeleteAgenda,
  onAddPejabat,
  onUpdatePejabat,
  onDeletePejabat,
  onAddDocument,
  onDeleteDocument,
  onUpdatePresence,
  onSaveNotulensi,
  onSendMessage,
  onLogout,
  sirenMuted,
  onToggleMuteSiren,
  emergencyActive
}: ProtokolerPanelProps) {
  
  // Tab Navigation in panel
  const [activeTab, setActiveTab] = useState<'menu' | 'dashboard' | 'agenda' | 'pejabat' | 'dokumen' | 'profile'>('menu');
  const [profileSubTab, setProfileSubTab] = useState<'profil' | 'regulasi' | 'sop'>('profil');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Dashboard Interactive Hub States
  const [isHubExpanded, setIsHubExpanded] = useState(false);
  const [dashboardPejabatFilter, setDashboardPejabatFilter] = useState<string | null>(null);

  // Simulated Password Change States
  const [simOldPassword, setSimOldPassword] = useState('');
  const [simNewPassword, setSimNewPassword] = useState('');
  const [passwordChangeMessage, setPasswordChangeMessage] = useState<{ text: string; isError: boolean } | null>(null);

  // Live Digital Clock State
  const [timeStr, setTimeStr] = useState('');
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' WIB');
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  // Search & Filter state
  const [agendaSearch, setAgendaSearch] = useState('');
  const [agendaFilter, setAgendaFilter] = useState<'Semua' | 'Hari Ini' | 'Akan Datang' | 'Berlangsung' | 'Selesai' | 'Dibatalkan'>('Semua');
  const [agendaPejabatFilter, setAgendaPejabatFilter] = useState<string | null>(null);
  const [pejabatSearch, setPejabatSearch] = useState('');
  const [docSearch, setDocSearch] = useState('');
  const [docTypeFilter, setDocTypeFilter] = useState<'Semua' | 'Rundown' | 'Sambutan' | 'Lampiran'>('Semua');

  // Dedicated states for the dashboard side-column document lookup
  const [sideDocSearch, setSideDocSearch] = useState('');
  const [sideDocFilter, setSideDocFilter] = useState<'Semua' | 'SOP' | 'Rundown' | 'Sambutan' | 'Regulasi'>('Semua');

  // Simulation State
  const [simSelectedAgendaId, setSimSelectedAgendaId] = useState('');
  const [simSelectedPejabatId, setSimSelectedPejabatId] = useState('');
  const [simLogs, setSimLogs] = useState<Array<{ time: string; text: string }>>([]);

  useEffect(() => {
    if (agendas.length > 0 && !simSelectedAgendaId) {
      setSimSelectedAgendaId(agendas[0].id);
    }
  }, [agendas, simSelectedAgendaId]);

  useEffect(() => {
    if (pejabatList.length > 0 && !simSelectedPejabatId) {
      setSimSelectedPejabatId(pejabatList[0].id);
    }
  }, [pejabatList, simSelectedPejabatId]);

  // Document CRUD Modal States
  const [showDocModal, setShowDocModal] = useState(false);
  const [editingDoc, setEditingDoc] = useState<Document | null>(null);
  const [formDocName, setFormDocName] = useState('');
  const [formDocType, setFormDocType] = useState<Document['type']>('Rundown');
  const [formDocSize, setFormDocSize] = useState('1.5 MB');

  const handleOpenAddDocModal = () => {
    setEditingDoc(null);
    setFormDocName('');
    setFormDocType('Rundown');
    setFormDocSize('1.5 MB');
    setShowDocModal(true);
  };

  const handleOpenEditDocModal = (doc: Document) => {
    setEditingDoc(doc);
    setFormDocName(doc.name);
    setFormDocType(doc.type);
    setFormDocSize(doc.size);
    setShowDocModal(true);
  };

  const handleSaveDocSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDocName.trim()) return;

    if (editingDoc) {
      const updatedDoc: Document = {
        ...editingDoc,
        name: formDocName.trim(),
        type: formDocType,
        size: formDocSize.trim() || '1.5 MB'
      };
      onAddDocument(updatedDoc);
    } else {
      const newDoc: Document = {
        id: `DOC-${Math.floor(100 + Math.random() * 900)}`,
        name: formDocName.trim(),
        type: formDocType,
        size: formDocSize.trim() || '1.5 MB',
        uploadedAt: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
      };
      onAddDocument(newDoc);
    }

    setShowDocModal(false);
  };

  // Pure MySQL Database Documents
  const allDashboardDocs = documents.map(d => ({
    id: d.id,
    name: d.name,
    type: d.type,
    size: d.size,
    uploadedAt: d.uploadedAt
  }));

  // Filter based on search & filter tabs
  const filteredDocs = allDashboardDocs.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(sideDocSearch.toLowerCase()) || 
                          doc.type.toLowerCase().includes(sideDocSearch.toLowerCase());
                          doc.type.toLowerCase().includes(sideDocSearch.toLowerCase());
    
    if (sideDocFilter === 'Semua') return matchesSearch;
    return matchesSearch && doc.type === sideDocFilter;
  });

  const handleTriggerSimulatePresence = (status: StatusKehadiran) => {
    if (!simSelectedAgendaId || !simSelectedPejabatId) return;
    
    const pjb = pejabatList.find(p => p.id === simSelectedPejabatId);
    const agenda = agendas.find(a => a.id === simSelectedAgendaId);
    if (!pjb || !agenda) return;

    let delegasi: DelegasiDetail | undefined = undefined;
    if (status === 'Diwakilkan') {
      delegasi = {
        namaDelegasi: 'Drs. H. Syarifudin, M.Si.',
        jabatanDelegasi: 'Plt. Asisten Daerah I Prov. Banten',
        noHPDelegasi: '+6281234567890',
        digantiNama: pjb.nama,
        alasan: 'Menghadiri Rapat Paripurna DPRD Prov. Banten'
      };
    }

    onUpdatePresence(simSelectedAgendaId, simSelectedPejabatId, status, delegasi);

    const now = new Date();
    const timeStrLog = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const logText = `Simulasi berhasil! ${pjb.nama} diubah statusnya menjadi [${status.toUpperCase()}] pada agenda "${agenda.judul.substring(0, 30)}..."`;
    setSimLogs(prev => [{ time: timeStrLog, text: logText }, ...prev]);
  };

  const handleSimulatePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordChangeMessage(null);

    if (simOldPassword.trim().length < 4) {
      setPasswordChangeMessage({ text: 'Kata sandi lama minimal 4 karakter!', isError: true });
      return;
    }

    if (simNewPassword.trim().length < 4) {
      setPasswordChangeMessage({ text: 'Kata sandi baru minimal 4 karakter!', isError: true });
      return;
    }

    // Catatan: Perubahan password sepenuhnya harus dilakukan melalui database MySQL.
    // Fitur ini adalah UI simulasi. Hubungkan ke endpoint update_password.php untuk produksi.
    setPasswordChangeMessage({ text: `Permintaan perubahan kata sandi dikirim. Hubungi Admin Database untuk perubahan permanen.`, isError: false });
    
    const nowLog = new Date();
    const logTime = nowLog.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setSimLogs(prev => [
      { time: logTime, text: `🔒 Permintaan perubahan kata sandi Protokoler diajukan ke Admin Database.` },
      ...prev
    ]);

    setSimOldPassword('');
    setSimNewPassword('');
  };

  // Chat State
  const [expandedChatId, setExpandedChatId] = useState<string | null>(null);
  const [chatInputs, setChatInputs] = useState<Record<string, string>>({});
  const chatScrollRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Modals state
  const [showAddAgendaModal, setShowAddAgendaModal] = useState(false);
  const [showAddPejabatModal, setShowAddPejabatModal] = useState(false);
  const [expandedMutasiPjbId, setExpandedMutasiPjbId] = useState<string | null>(null);
  const [editingAgenda, setEditingAgenda] = useState<Agenda | null>(null);
  const [editingPejabat, setEditingPejabat] = useState<Pejabat | null>(null);

  // CRUD states for Riwayat Jabatan & Mutasi
  const [showMutasiModal, setShowMutasiModal] = useState(false);
  const [mutasiTargetPejabat, setMutasiTargetPejabat] = useState<Pejabat | null>(null);
  const [editingMutasiIndex, setEditingMutasiIndex] = useState<number | null>(null);
  const [formMutasiTanggal, setFormMutasiTanggal] = useState('');
  const [formMutasiDari, setFormMutasiDari] = useState('');
  const [formMutasiKe, setFormMutasiKe] = useState('');
  const [formMutasiKeterangan, setFormMutasiKeterangan] = useState('');

  const handleAddMutasiClick = (pjb: Pejabat) => {
    setMutasiTargetPejabat(pjb);
    setEditingMutasiIndex(null);
    setFormMutasiTanggal(new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }));
    setFormMutasiDari(pjb.jabatan); // default to current active position
    setFormMutasiKe('');
    setFormMutasiKeterangan('Pelantikan / Penugasan Baru');
    setShowMutasiModal(true);
  };

  const handleEditMutasiClick = (pjb: Pejabat, index: number) => {
    const item = pjb.riwayatJabatan[index];
    setMutasiTargetPejabat(pjb);
    setEditingMutasiIndex(index);
    setFormMutasiTanggal(item.tanggal);
    setFormMutasiDari(item.dari);
    setFormMutasiKe(item.ke);
    setFormMutasiKeterangan(item.keterangan);
    setShowMutasiModal(true);
  };

  const handleDeleteMutasi = (pjb: Pejabat, index: number) => {
    if (confirm('Apakah Anda yakin ingin menghapus riwayat jabatan ini dari sistem?')) {
      const nextRiwayat = pjb.riwayatJabatan.filter((_, idx) => idx !== index);
      const updatedPjb: Pejabat = {
        ...pjb,
        riwayatJabatan: nextRiwayat
      };
      onUpdatePejabat(updatedPjb);
    }
  };

  const handleSaveMutasiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mutasiTargetPejabat) return;

    const newMutasiRecord = {
      tanggal: formMutasiTanggal,
      dari: formMutasiDari,
      ke: formMutasiKe,
      keterangan: formMutasiKeterangan
    };

    let nextRiwayat = [...mutasiTargetPejabat.riwayatJabatan];
    if (editingMutasiIndex !== null) {
      nextRiwayat[editingMutasiIndex] = newMutasiRecord;
    } else {
      nextRiwayat.push(newMutasiRecord);
    }

    // Automatically update current position (jabatan) to 'ke' if they are saving a new mutation,
    // or if they are editing the latest mutasi record.
    const isLatestOrNew = editingMutasiIndex === null || editingMutasiIndex === nextRiwayat.length - 1;
    const updatedPjb: Pejabat = {
      ...mutasiTargetPejabat,
      jabatan: isLatestOrNew && formMutasiKe ? formMutasiKe : mutasiTargetPejabat.jabatan,
      riwayatJabatan: nextRiwayat
    };

    onUpdatePejabat(updatedPjb);
    setShowMutasiModal(false);
    setMutasiTargetPejabat(null);
    setEditingMutasiIndex(null);
    setFormMutasiTanggal('');
    setFormMutasiDari('');
    setFormMutasiKe('');
    setFormMutasiKeterangan('');
  };

  const handleEditAgenda = (evt: Agenda) => {
    setEditingAgenda(evt);
    setFormJudul(evt.judul);
    setFormTanggal(evt.tanggal);
    setFormJam(evt.jam);
    setFormKategori(evt.kategori);
    setFormTempat(evt.tempat);
    setFormKoordinat(evt.koordinat);
    setFormDresscode(evt.dresscode);
    setFormDeskripsi(evt.deskripsi);
    setFormPrioritas(evt.prioritas);
    setFormTagPejabat(evt.pesertaIds);
    setFormPic(evt.pic || '');
    setFormUndangan(evt.undangan || '');
    setFormCrew(evt.crew || '');
    setUploadedFiles([]);
    setShowAddAgendaModal(true);
  };

  const handleEditPejabat = (pjb: Pejabat) => {
    setEditingPejabat(pjb);
    setFormPjbNama(pjb.nama);
    setFormPjbJabatan(pjb.jabatan);
    setFormPjbNip(pjb.nip);
    setFormPjbGolongan(pjb.golongan);
    setFormPjbNoHP(pjb.noHP);
    setFormPjbInisial(pjb.inisial);
    setFormPjbStatus(pjb.status || 'aktif');
    setShowAddPejabatModal(true);
  };

  // New Agenda Form fields
  const [formJudul, setFormJudul] = useState('');
  const [formTanggal, setFormTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [formJam, setFormJam] = useState('12:00');
  const [formKategori, setFormKategori] = useState('Rapat Koordinasi');
  const [formTempat, setFormTempat] = useState('');
  const [formKoordinat, setFormKoordinat] = useState('-6.162, 106.143');
  const [formDresscode, setFormDresscode] = useState('Batik Banten');
  const [formDeskripsi, setFormDeskripsi] = useState('');
  const [formPrioritas, setFormPrioritas] = useState<'Tinggi' | 'Sedang' | 'Rendah'>('Sedang');
  const [formTagPejabat, setFormTagPejabat] = useState<string[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<Array<{ name: string; type: 'Rundown' | 'Sambutan' | 'Lampiran'; size: string }>>([]);
  const [formPic, setFormPic] = useState('');
  const [formUndangan, setFormUndangan] = useState('');
  const [formCrew, setFormCrew] = useState('');

  // New Pejabat Form fields
  const [formPjbNama, setFormPjbNama] = useState('');
  const [formPjbJabatan, setFormPjbJabatan] = useState('');
  const [formPjbNip, setFormPjbNip] = useState('');
  const [formPjbGolongan, setFormPjbGolongan] = useState('Pembina Utama (IV/e)');
  const [formPjbNoHP, setFormPjbNoHP] = useState('+62811');
  const [formPjbInisial, setFormPjbInisial] = useState('');
  const [formPjbStatus, setFormPjbStatus] = useState<'aktif' | 'nonaktif' | 'pensiun' | 'mpp'>('aktif');

  // Delegation Form local states
  const [delegationForm, setDelegationForm] = useState<{ agendaId: string; pejabatId: string } | null>(null);
  const [delegationNama, setDelegationNama] = useState('');
  const [delegationJabatan, setDelegationJabatan] = useState('Kepala Bidang');
  const [delegationNoHP, setDelegationNoHP] = useState('');
  const [delegationAlasan, setDelegationAlasan] = useState('');

  // Notulensi/Minutes form state
  const [notulensiFormAgendaId, setNotulensiFormAgendaId] = useState<string | null>(null);
  const [notulensiIsi, setNotulensiIsi] = useState('');
  const [notulensiFileName, setNotulensiFileName] = useState('notulensi_rapat_bukti.pdf');
  const [notulensiWriter, setNotulensiWriter] = useState('Tim Protokol Utama');

  // Calendar Widget state
  const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth());
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear());
  const [selectedCalendarDateStr, setSelectedCalendarDateStr] = useState<string | null>(null);

  // Auto scroll chats
  useEffect(() => {
    if (expandedChatId) {
      setTimeout(() => {
        chatScrollRefs.current[expandedChatId]?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    }
  }, [expandedChatId, agendas]);

  // Helper values
  const todayStr = new Date().toISOString().split('T')[0];
  const todayAgendasCount = agendas.filter(evt => evt.tanggal === todayStr).length;

  // Emergency agendas - DISABLED: User requested to turn off the emergency/siren system because it was annoying and incorrect for future simulated dates
  const emergencyAgendas: Agenda[] = [];

  const handleSendChat = (agendaId: string) => {
    const text = chatInputs[agendaId] || '';
    if (!text.trim()) return;
    onSendMessage(agendaId, text, 'Tim Protokol Utama', 'Protokoler');
    setChatInputs(prev => ({ ...prev, [agendaId]: '' }));
  };

  const handleDownloadPDF = (tabType: 'dashboard' | 'agenda') => {
    let agendaListToExport: Agenda[] = [];
    let filterPimpinanLabel = 'Semua Pimpinan';
    let filterStatusLabel = 'Semua';

    if (tabType === 'dashboard') {
      agendaListToExport = agendas.filter(evt => {
        if (!dashboardPejabatFilter) return true;
        if (dashboardPejabatFilter === 'PKK') {
          return evt.prioritas === 'Rendah' || evt.kategori.toLowerCase().includes('pkk');
        }
        return evt.pesertaIds.includes(dashboardPejabatFilter);
      });

      if (dashboardPejabatFilter) {
        if (dashboardPejabatFilter === 'PJB-001') filterPimpinanLabel = 'Gubernur Banten';
        else if (dashboardPejabatFilter === 'PJB-002') filterPimpinanLabel = 'Wakil Gubernur Banten';
        else if (dashboardPejabatFilter === 'PJB-003') filterPimpinanLabel = 'Sekda Banten';
        else if (dashboardPejabatFilter === 'PKK') filterPimpinanLabel = 'Ketua TP PKK Banten';
      }
    } else {
      agendaListToExport = agendas.filter(evt => {
        const matchSearch = evt.judul.toLowerCase().includes(agendaSearch.toLowerCase()) || 
                            evt.tempat.toLowerCase().includes(agendaSearch.toLowerCase());
        const isToday = evt.tanggal === todayStr;
        
        let matchPejabat = true;
        if (agendaPejabatFilter) {
          if (agendaPejabatFilter === 'PKK') {
            matchPejabat = evt.prioritas === 'Rendah' || evt.kategori.toLowerCase().includes('pkk');
          } else {
            matchPejabat = evt.pesertaIds.includes(agendaPejabatFilter);
          }
        }
        
        if (agendaFilter === 'Hari Ini') return isToday && matchSearch && matchPejabat;
        if (agendaFilter === 'Semua') return matchSearch && matchPejabat;
        return evt.status === agendaFilter && matchSearch && matchPejabat;
      });

      if (agendaPejabatFilter) {
        const pjb = pejabatList.find(p => p.id === agendaPejabatFilter);
        filterPimpinanLabel = pjb ? pjb.nama : (agendaPejabatFilter === 'PKK' ? 'Ketua TP PKK Banten' : 'Semua Pimpinan');
      }
      filterStatusLabel = agendaFilter;
    }

    // Sort by Date & Time
    agendaListToExport = [...agendaListToExport].sort((a, b) => {
      const dateCompare = a.tanggal.localeCompare(b.tanggal);
      if (dateCompare !== 0) return dateCompare;
      return a.jam.localeCompare(b.jam);
    });

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const fontHeader = 'helvetica';
    const fontTitle = 'times';

    let currentY = 15;

    // --- DRAW OFFICIAL HEADERS (KOP SURAT) ---
    doc.setFont(fontHeader, 'bold');
    doc.setFontSize(14);
    doc.setTextColor(26, 44, 84); // Navy
    doc.text('PEMERINTAH PROVINSI BANTEN', 105, currentY, { align: 'center' });
    
    currentY += 5;
    doc.setFontSize(11);
    doc.text('SEKRETARIAT DAERAH', 105, currentY, { align: 'center' });
    
    currentY += 5;
    doc.setFontSize(12);
    doc.setTextColor(26, 92, 56); // Brand Green
    doc.text('BIRO ADMINISTRASI PIMPINAN (ADPIM)', 105, currentY, { align: 'center' });
    
    currentY += 4;
    doc.setFont(fontHeader, 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139); // Slate Grey
    doc.text('Kawasan Pusat Pemerintahan Provinsi Banten (KP3B), Kec. Curug, Kota Serang - Banten', 105, currentY, { align: 'center' });
    
    currentY += 4;
    // Thick double line separator
    doc.setDrawColor(26, 44, 84);
    doc.setLineWidth(0.8);
    doc.line(15, currentY, 195, currentY);
    doc.setLineWidth(0.2);
    doc.line(15, currentY + 0.8, 195, currentY + 0.8);

    // --- TITLE OF REPORT ---
    currentY += 10;
    doc.setFont(fontTitle, 'bold');
    doc.setFontSize(13);
    doc.setTextColor(20, 20, 20);
    doc.text('LAPORAN RINGKASAN AGENDA KERJA PIMPINAN DAERAH', 105, currentY, { align: 'center' });

    currentY += 5;
    doc.setFont(fontHeader, 'italic');
    doc.setFontSize(9);
    doc.text('Dokumen Resmi Keprotokolan Daerah Provinsi Banten', 105, currentY, { align: 'center' });

    // --- METADATA SECTION ---
    currentY += 10;
    doc.setFont(fontHeader, 'normal');
    doc.setFontSize(9);
    doc.setTextColor(50, 50, 50);

    // Left Column
    doc.setFont(fontHeader, 'bold');
    doc.text('Klasifikasi Pimpinan:', 15, currentY);
    doc.setFont(fontHeader, 'normal');
    doc.text(filterPimpinanLabel, 52, currentY);

    doc.setFont(fontHeader, 'bold');
    doc.text('Status Agenda:', 15, currentY + 5);
    doc.setFont(fontHeader, 'normal');
    doc.text(filterStatusLabel, 52, currentY + 5);

    // Right Column
    doc.setFont(fontHeader, 'bold');
    doc.text('Tanggal Unduh:', 125, currentY);
    doc.setFont(fontHeader, 'normal');
    doc.text(new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), 151, currentY);

    doc.setFont(fontHeader, 'bold');
    doc.text('Waktu Unduh:', 125, currentY + 5);
    doc.setFont(fontHeader, 'normal');
    doc.text(new Date().toLocaleTimeString('id-ID') + ' WIB', 151, currentY + 5);

    currentY += 12;

    // Draw table header bg
    doc.setFillColor(18, 44, 84); // Dark Navy
    doc.rect(15, currentY, 180, 8, 'F');

    // Header Texts
    doc.setFont(fontHeader, 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(255, 255, 255);
    doc.text('NO', 18.5, currentY + 5.5, { align: 'center' });
    doc.text('HARI/TANGGAL', 39.5, currentY + 5.5, { align: 'center' });
    doc.text('ACARA/KEGIATAN & PIC', 95, currentY + 5.5, { align: 'center' });
    doc.text('LOKASI / TEMPAT', 150, currentY + 5.5, { align: 'center' });
    doc.text('STATUS', 182.5, currentY + 5.5, { align: 'center' });

    currentY += 8;

    // Table rows
    doc.setTextColor(30, 30, 30);
    doc.setFont(fontHeader, 'normal');
    doc.setFontSize(8);

    if (agendaListToExport.length === 0) {
      doc.setFont(fontHeader, 'italic');
      doc.text('Tidak ada data agenda yang cocok dengan filter aktif.', 105, currentY + 8, { align: 'center' });
      currentY += 15;
    } else {
      agendaListToExport.forEach((evt, idx) => {
        const dateObj = new Date(evt.tanggal);
        const dayStr = isNaN(dateObj.getTime())
          ? evt.tanggal
          : dateObj.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });
        
        const dateString = `${dayStr}\n${evt.jam} WIB`;
        
        let acaraDetails = evt.judul;
        if (evt.pic) acaraDetails += `\n\nPIC: ${evt.pic}`;
        else acaraDetails += `\n\nPIC: Staf Protokol Adpim`;
        
        let statusText: string = evt.status;
        if (tabType === 'dashboard' && dashboardPejabatFilter && dashboardPejabatFilter !== 'PKK') {
          statusText = evt.kehadiran[dashboardPejabatFilter] || statusText;
        } else if (evt.pesertaIds.length > 0) {
          statusText = evt.kehadiran[evt.pesertaIds[0]] || statusText;
        }

        const linesDate = doc.splitTextToSize(dateString, 28);
        const linesAcara = doc.splitTextToSize(acaraDetails, 66);
        const linesTempat = doc.splitTextToSize(evt.tempat, 39);
        const linesStatus = doc.splitTextToSize(statusText.toUpperCase(), 20);

        const rowHeight = Math.max(
          linesDate.length * 4.5,
          linesAcara.length * 4.2,
          linesTempat.length * 4.2,
          linesStatus.length * 4.5
        ) + 6;

        if (currentY + rowHeight > 275) {
          doc.addPage();
          
          doc.setFont(fontHeader, 'bold');
          doc.setFontSize(7.5);
          doc.setTextColor(100, 116, 139);
          doc.text('BIRO ADMINISTRASI PIMPINAN PROV BANTEN - DAFTAR AGENDA', 15, 10);
          doc.line(15, 12, 195, 12);
          
          currentY = 16;
          
          doc.setFillColor(18, 44, 84);
          doc.rect(15, currentY, 180, 8, 'F');
          
          doc.setFont(fontHeader, 'bold');
          doc.setFontSize(8.5);
          doc.setTextColor(255, 255, 255);
          doc.text('NO', 18.5, currentY + 5.5, { align: 'center' });
          doc.text('HARI/TANGGAL', 39.5, currentY + 5.5, { align: 'center' });
          doc.text('ACARA/KEGIATAN & PIC', 95, currentY + 5.5, { align: 'center' });
          doc.text('LOKASI / TEMPAT', 150, currentY + 5.5, { align: 'center' });
          doc.text('STATUS', 182.5, currentY + 5.5, { align: 'center' });
          
          currentY += 8;
          doc.setFont(fontHeader, 'normal');
          doc.setFontSize(8);
          doc.setTextColor(30, 30, 30);
        }

        doc.setDrawColor(220, 225, 230);
        doc.rect(15, currentY, 180, rowHeight);
        
        doc.line(22, currentY, 22, currentY + rowHeight);
        doc.line(57, currentY, 57, currentY + rowHeight);
        doc.line(127, currentY, 127, currentY + rowHeight);
        doc.line(170, currentY, 170, currentY + rowHeight);

        const midY = currentY + 4;

        doc.setFont(fontHeader, 'bold');
        doc.text(String(idx + 1), 18.5, midY + 1, { align: 'center' });

        doc.setFont(fontHeader, 'bold');
        doc.text(linesDate, 39.5, midY, { align: 'center' });

        doc.setFont(fontHeader, 'bold');
        doc.text(linesAcara[0], 59, midY);
        doc.setFont(fontHeader, 'normal');
        for (let i = 1; i < linesAcara.length; i++) {
          doc.text(linesAcara[i], 59, midY + (i * 4));
        }

        doc.text(linesTempat, 129, midY);

        doc.setFont(fontHeader, 'bold');
        if (statusText.toLowerCase() === 'hadir' || statusText.toLowerCase() === 'selesai' || statusText.toLowerCase() === 'otw') {
          doc.setTextColor(26, 92, 56);
        } else if (statusText.toLowerCase() === 'batal' || statusText.toLowerCase() === 'dibatalkan') {
          doc.setTextColor(190, 24, 74);
        } else {
          doc.setTextColor(217, 119, 6);
        }
        doc.text(linesStatus, 182.5, midY + 1, { align: 'center' });
        doc.setTextColor(30, 30, 30);

        currentY += rowHeight;
      });
    }

    if (currentY + 45 > 285) {
      doc.addPage();
      currentY = 20;
    } else {
      currentY += 12;
    }

    doc.setFont(fontHeader, 'normal');
    doc.setFontSize(9.5);
    doc.text('Mengetahui / Menyetujui,', 140, currentY);
    doc.setFont(fontHeader, 'bold');
    doc.text('Plt. KEPALA BIRO ADMINISTRASI PIMPINAN', 115, currentY + 5);
    doc.text('SEKRETARIAT DAERAH PROVINSI BANTEN', 118, currentY + 10);

    currentY += 32;
    doc.text('(Kepala Biro Administrasi Pimpinan)', 122, currentY);
    doc.setFont(fontHeader, 'normal');
    doc.text('Pembina Utama Madya (IV/d)', 132, currentY + 4.5);
    doc.text('NIP. 19800101 200501 1 001', 133, currentY + 9);

    const filename = `PROAKTIF_BANTEN_LAPORAN_AGENDA_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(filename);
  };

  const handleCreateAgendaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formJudul || !formTempat) {
      alert('Harap isi Judul dan Tempat kegiatan.');
      return;
    }

    // Prepare documents
    const newlyCreatedDocIds: string[] = [];
    uploadedFiles.forEach((f, idx) => {
      const docId = `DOC-${Date.now()}-${idx}`;
      newlyCreatedDocIds.push(docId);
      onAddDocument({
        id: docId,
        name: f.name,
        type: f.type,
        size: f.size,
        uploadedAt: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
      });
    });

    if (editingAgenda) {
      const updatedAgenda: Agenda = {
        ...editingAgenda,
        judul: formJudul,
        tanggal: formTanggal,
        jam: formJam,
        kategori: formKategori,
        tempat: formTempat,
        koordinat: formKoordinat,
        dresscode: formDresscode,
        deskripsi: formDeskripsi,
        prioritas: formPrioritas,
        pesertaIds: formTagPejabat,
        dokumenIds: [...editingAgenda.dokumenIds, ...newlyCreatedDocIds],
        pic: formPic,
        undangan: formUndangan,
        crew: formCrew,
        kehadiran: (() => {
          const updatedKehadiran = { ...editingAgenda.kehadiran };
          formTagPejabat.forEach(pid => {
            if (!(pid in updatedKehadiran)) {
              updatedKehadiran[pid] = 'Menunggu';
            }
          });
          Object.keys(updatedKehadiran).forEach(pid => {
            if (!formTagPejabat.includes(pid)) {
              delete updatedKehadiran[pid];
            }
          });
          return updatedKehadiran;
        })()
      };
      onUpdateAgenda(updatedAgenda);
      setEditingAgenda(null);
    } else {
      // Initial presence for tagged officials is 'Menunggu'
      const initialKehadiranRecord: Record<string, StatusKehadiran> = {};
      formTagPejabat.forEach(pid => {
        initialKehadiranRecord[pid] = 'Menunggu';
      });

      const newAgenda: Agenda = {
        id: `EVT-${Date.now().toString().slice(-4)}`,
        judul: formJudul,
        tanggal: formTanggal,
        jam: formJam,
        kategori: formKategori,
        tempat: formTempat,
        koordinat: formKoordinat,
        dresscode: formDresscode,
        deskripsi: formDeskripsi,
        prioritas: formPrioritas,
        pesertaIds: formTagPejabat,
        status: 'Akan Datang',
        kehadiran: initialKehadiranRecord,
        dokumenIds: newlyCreatedDocIds,
        chat: [],
        estimasiPeserta: 30,
        pic: formPic || 'Biro Adpim (Staf Protokol Banten)',
        undangan: formUndangan || 'UNDANGAN.pdf',
        crew: formCrew || (formPrioritas === 'Tinggi' ? '👮 Walpri POLRI + Tim Kawal' : formPrioritas === 'Sedang' ? '🚙 Tim Protokol Utama' : 'Tim Pendamping Adpim')
      };

      onAddAgenda(newAgenda);
    }

    setShowAddAgendaModal(false);
    
    // reset form
    setFormJudul('');
    setFormTempat('');
    setFormTagPejabat([]);
    setFormPic('');
    setFormUndangan('');
    setFormCrew('');
    setUploadedFiles([]);
  };

  const handleCreatePejabatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formPjbNama || !formPjbNip) {
      alert('Nama Lengkap dan NIP wajib diisi.');
      return;
    }

    if (editingPejabat) {
      const updatedPjb: Pejabat = {
        ...editingPejabat,
        nama: formPjbNama,
        jabatan: formPjbJabatan,
        nip: formPjbNip,
        golongan: formPjbGolongan,
        noHP: formPjbNoHP || '+62811',
        status: formPjbStatus,
        inisial: formPjbInisial || formPjbNama.slice(0, 2).toUpperCase(),
        riwayatJabatan: formPjbJabatan !== editingPejabat.jabatan ? [
          ...editingPejabat.riwayatJabatan,
          {
            tanggal: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
            dari: editingPejabat.jabatan,
            ke: formPjbJabatan,
            keterangan: 'Mutasi Jabatan Baru'
          }
        ] : editingPejabat.riwayatJabatan
      };
      onUpdatePejabat(updatedPjb);
      setEditingPejabat(null);
    } else {
      const newPjb: Pejabat = {
        id: `PJB-${Date.now().toString().slice(-3)}`,
        nama: formPjbNama,
        jabatan: formPjbJabatan,
        nip: formPjbNip,
        golongan: formPjbGolongan,
        noHP: formPjbNoHP || '+62811',
        status: formPjbStatus,
        inisial: formPjbInisial || formPjbNama.slice(0, 2).toUpperCase(),
        riwayatJabatan: [
          {
            tanggal: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
            dari: 'Sebelumnya',
            ke: formPjbJabatan,
            keterangan: 'Pelantikan Jabatan Baru'
          }
        ]
      };
      onAddPejabat(newPjb);
    }

    setShowAddPejabatModal(false);

    setFormPjbNama('');
    setFormPjbJabatan('');
    setFormPjbNip('');
    setFormPjbInisial('');
    setFormPjbNoHP('+62811');
    setFormPjbStatus('aktif');
  };

  const getStatusColorClass = (status: StatusKehadiran) => {
    switch (status) {
      case 'Hadir': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'OTW': return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'Tunda': return 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse';
      case 'Diwakilkan': return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Batal': return 'bg-rose-50 text-rose-700 border-rose-200';
      default: return 'bg-gray-50 text-gray-400 border-gray-200';
    }
  };

  const handleSimulateWA = (agendaJudul: string, pjbNama: string, hp: string) => {
    const textMsg = `Yth. Bapak ${pjbNama}, mohon izin berkoordinasi, agenda "${agendaJudul}" akan segera dimulai di lokasi. Mohon konfirmasi kehadiran Bapak di aplikasi ProAktif Banten. Terima kasih. - Protokol Banten`;
    alert(`[Koneksi WhatsApp API] Mengirimkan pesan pengingat otomatis:\n\nKe: ${hp}\nPesan:\n"${textMsg}"`);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-800 font-sans">
      
      {/* 1. SIDEBAR NAVIGATION */}
      {/* Overlay backdrop on mobile */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-30 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
      
      <aside className={`fixed lg:static inset-y-0 left-0 w-64 bg-sky-50/90 flex flex-col shrink-0 justify-between text-slate-800 border-r border-blue-100 shadow-lg transition-transform duration-300 z-40 lg:translate-x-0 overflow-y-auto ${
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div>
          {/* Logo Brand Header */}
          <div className="p-6 border-b border-blue-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-medium rounded-lg flex items-center justify-center text-white font-bold text-base shadow-md">
                PA
              </div>
              <div>
                <h1 className="font-serif text-xl font-bold tracking-tight text-brand-dark italic leading-none">
                  ProAktif
                </h1>
                <span className="text-[9px] font-sans tracking-widest text-brand-gold block mt-1 uppercase font-bold">PROV BANTEN</span>
              </div>
            </div>
            
            {/* Mobile Close Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg bg-sky-100 text-slate-800 hover:bg-sky-200 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="p-4">
            <div className="bg-white px-3.5 py-2 rounded-lg border border-blue-100 flex items-center gap-2 font-bold text-slate-700 text-[10px] shadow-3xs">
              <span className="w-2 h-2 rounded-full bg-brand-medium animate-ping inline-block" />
              Protokoler • Operator Utama
            </div>
          </div>

          {/* Nav Menu */}
          <nav className="p-4 pt-0 space-y-1.5">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest block px-3 mb-2 font-sans">MENU OPERATOR</span>
            
            <button
              type="button"
              id="sidebar-btn-menu"
              onClick={() => {
                setActiveTab('menu');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all duration-200 cursor-pointer ${
                activeTab === 'menu'
                  ? 'bg-brand-medium text-white shadow-md border-l-4 border-brand-gold'
                  : 'text-slate-600 hover:bg-blue-100/50 hover:text-brand-dark'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <LayoutDashboard className={`w-4.5 h-4.5 ${activeTab === 'menu' ? 'text-white' : 'text-brand-medium'}`} />
                Dasbor Menu Hub
              </span>
              <span className="bg-brand-gold/20 text-brand-gold px-2 py-0.5 rounded-full text-[9px] font-black uppercase">
                UTAMA
              </span>
            </button>

            <button
              type="button"
              id="sidebar-btn-dashboard"
              onClick={() => {
                setActiveTab('dashboard');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all duration-200 cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-brand-medium text-white shadow-md border-l-4 border-brand-gold'
                  : 'text-slate-600 hover:bg-blue-100/50 hover:text-brand-dark'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Clock className={`w-4.5 h-4.5 ${activeTab === 'dashboard' ? 'text-white' : 'text-brand-medium'}`} />
                Pemantauan Live &amp; Chat
              </span>
              {emergencyAgendas.length > 0 && (
                <span className="w-2 h-2 rounded-full bg-brand-gold animate-pulse" />
              )}
            </button>

            <button
              type="button"
              id="sidebar-btn-agenda"
              onClick={() => {
                setActiveTab('agenda');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all duration-200 cursor-pointer ${
                activeTab === 'agenda'
                  ? 'bg-brand-medium text-white shadow-md border-l-4 border-brand-gold'
                  : 'text-slate-600 hover:bg-blue-100/50 hover:text-brand-dark'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Calendar className={`w-4.5 h-4.5 ${activeTab === 'agenda' ? 'text-white' : 'text-brand-medium'}`} />
                Agenda &amp; Kegiatan
              </span>
              <span className="bg-brand-medium/10 text-brand-medium border border-brand-medium/20 px-2 py-0.5 rounded-full text-[10px]">
                {todayAgendasCount} hari ini
              </span>
            </button>

            <button
              type="button"
              id="sidebar-btn-pejabat"
              onClick={() => {
                setActiveTab('pejabat');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all duration-200 cursor-pointer ${
                activeTab === 'pejabat'
                  ? 'bg-brand-medium text-white shadow-md border-l-4 border-brand-gold'
                  : 'text-slate-600 hover:bg-blue-100/50 hover:text-brand-dark'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Users className={`w-4.5 h-4.5 ${activeTab === 'pejabat' ? 'text-white' : 'text-brand-medium'}`} />
                Database Pejabat
              </span>
              <span className="bg-brand-medium/10 text-brand-medium border border-brand-medium/20 px-2 py-0.5 rounded-full text-[10px]">
                {pejabatList.length} orang
              </span>
            </button>

            <button
              type="button"
              id="sidebar-btn-dokumen"
              onClick={() => {
                setActiveTab('dokumen');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all duration-200 cursor-pointer ${
                activeTab === 'dokumen'
                  ? 'bg-brand-medium text-white shadow-md border-l-4 border-brand-gold'
                  : 'text-slate-600 hover:bg-blue-100/50 hover:text-brand-dark'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <FileText className={`w-4.5 h-4.5 ${activeTab === 'dokumen' ? 'text-white' : 'text-brand-medium'}`} />
                Dokumen &amp; Arsip
              </span>
              <span className="bg-brand-medium/10 text-brand-medium border border-brand-medium/20 px-2 py-0.5 rounded-full text-[10px]">
                {documents.length} berkas
              </span>
            </button>

            <button
              type="button"
              id="sidebar-btn-profile"
              onClick={() => {
                setActiveTab('profile');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all duration-200 cursor-pointer ${
                activeTab === 'profile'
                  ? 'bg-brand-medium text-white shadow-md border-l-4 border-brand-gold'
                  : 'text-slate-600 hover:bg-blue-100/50 hover:text-brand-dark'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Shield className={`w-4.5 h-4.5 ${activeTab === 'profile' ? 'text-white' : 'text-brand-medium'}`} />
                Profile
              </span>
              <span className="bg-brand-gold/20 text-brand-gold px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase">
                SOP
              </span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer Profile & Logout */}
        <div className="p-4 border-t border-blue-100 bg-blue-50/50">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-brand-medium/10 border border-brand-medium/20 flex items-center justify-center text-brand-medium font-bold text-sm">
              PR
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800 truncate leading-tight">Protokoler</p>
              <span className="text-[10px] text-slate-500 font-medium">Biro Adpim Banten</span>
            </div>
          </div>
          <button
            type="button"
            id="sidebar-btn-logout"
            onClick={onLogout}
            className="w-full py-2 bg-rose-50 hover:bg-rose-100/70 text-brand-gold hover:text-red-700 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer border border-rose-200"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar Sistem (Logout)
          </button>
        </div>
      </aside>

      {/* 2. MAIN SECTION CONTENT */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* Top bar header */}
        <header className="bg-white px-4 lg:px-8 py-4 lg:py-5 border-b border-slate-200/80 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 shrink-0 shadow-xs">
          <div className="flex items-center gap-3">
            {/* Mobile menu trigger */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-250 text-slate-800 transition cursor-pointer flex items-center justify-center shrink-0 border border-slate-200"
              title="Buka Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl lg:text-2xl font-serif text-blue-950 font-bold italic tracking-tight flex items-center gap-2">
                  ProAktif 
                  <span className="hidden sm:inline-block text-[10px] font-sans not-italic font-bold bg-blue-500/10 text-brand-dark px-2 py-0.5 rounded-full uppercase tracking-wider">
                    Biro Adpim
                  </span>
                </h1>
                {activeTab !== 'menu' && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('menu')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-black rounded-lg transition border border-slate-250 cursor-pointer ml-1 select-none"
                  >
                    ← Menu Hub
                  </button>
                )}
              </div>
              <p className="text-[11px] lg:text-xs text-slate-500 font-semibold leading-tight">
                {activeTab === 'menu' && 'Dasbor Utama Hub Navigasi Pelayanan'}
                {activeTab === 'dashboard' && 'Dashboard Pemantauan Agenda Pimpinan'}
                {activeTab === 'agenda' && 'Kelola Agenda & Kegiatan Pimpinan'}
                {activeTab === 'pejabat' && 'Database Pimpinan & Riwayat Mutasi'}
                {activeTab === 'dokumen' && 'Pusat Dokumen & Rundown Acara'}
                {activeTab === 'profile' && 'Portal Profile & Regulasi Biro Adpim'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 md:gap-4 text-xs font-semibold justify-between md:justify-end">
            {/* Audio Siren Alert Control Indicator */}
            {emergencyActive && (
              <div className="flex items-center gap-2 bg-red-50 border-2 border-red-200 px-3 py-1.5 rounded-lg text-red-800 animate-pulse">
                <span className="w-2 h-2 bg-red-600 rounded-full animate-bounce" />
                <span className="font-bold text-[10px] lg:text-xs">SIRINE AKTIF</span>
                <button
                  type="button"
                  id="btn-toggle-siren-mute"
                  onClick={onToggleMuteSiren}
                  className="p-1 bg-red-200 hover:bg-red-300 text-red-900 rounded-md flex items-center justify-center transition cursor-pointer"
                  title={sirenMuted ? 'Nyalakan Suara Sirine' : 'Senyapkan Suara Sirine'}
                >
                  {sirenMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              </div>
            )}

            <div className="text-right font-mono bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-lg shadow-2xs shrink-0">
              <span className="text-slate-400 block text-[8px] uppercase font-extrabold tracking-wider leading-none mb-0.5">JAM DIGITAL</span>
              <span className="text-slate-800 font-bold text-[11px]">{timeStr || '10:15:36 WIB'}</span>
            </div>

            <div className="flex items-center space-x-2.5 pl-3 border-l border-slate-200 shrink-0">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-slate-800">Admin Protokol</p>
                <p className="text-[9px] text-slate-400 font-medium">Biro Adpim Banten</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-slate-100 border-2 border-blue-600 flex items-center justify-center overflow-hidden font-extrabold text-slate-700 shadow-sm text-xs">
                AP
              </div>
            </div>
          </div>
        </header>

        {/* Content Tab Workspace */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="max-w-7xl mx-auto w-full p-3 xs:p-4 md:p-6 lg:p-8 space-y-6 lg:space-y-8">
          
          {/* O. MAIN ORBITAL MENU HUB VIEW */}
          {activeTab === 'menu' && (
            <div className="flex flex-col items-center justify-center space-y-6 py-6 animate-fade-in">
              <div className="text-center max-w-xl">
                <span className="text-[10px] bg-blue-900 text-red-100 font-extrabold px-3 py-1 rounded-full uppercase tracking-widest border border-red-500/30">
                  Dashboard Hub Utama
                </span>
                <h2 className="text-2xl font-serif font-extrabold text-blue-950 mt-2">Sistem Keprotokolan Daerah Banten</h2>
                <p className="text-xs text-slate-500 font-bold mt-1">
                  Selamat datang kembali, Staf Protokoler. Gunakan kemudi orbital di bawah untuk membuka modul pelayanan keprotokolan terpadu Provinsi Banten.
                </p>
              </div>

              {/* Banten ProAktif Steering Wheel Navigation Hub */}
              <div 
                className="p-6 relative overflow-visible w-full max-w-4xl"
                onMouseEnter={() => setIsHubExpanded(true)}
                onMouseLeave={() => setIsHubExpanded(false)}
              >
                <div className="text-center mb-4">
                  <h3 className="font-serif text-base font-bold text-slate-800">Pusat Navigasi &amp; Modul Kerja ProAktif</h3>
                  <p className="text-xs text-slate-500 xl:block hidden">Arahkan kursor Anda ke logo pusat untuk membuka seluruh pilihan menu keprotokolan Banten.</p>
                  <p className="text-xs text-slate-500 xl:hidden block">Pilih menu keprotokolan terpadu di bawah untuk mengaktifkan filter lembar kerja harian.</p>
                </div>

                {/* --- 1. DESKTOP INTERACTIVE ORBITAL HUB (xl and up) --- */}
                <div className="hidden xl:flex relative w-full items-center justify-center pt-14 pb-10 xl:pt-16 xl:pb-12 min-h-[420px] overflow-visible">
                  
                  {/* Surrounding Cards - Layout with Grid on Desktop */}
                  <div className="grid grid-cols-3 gap-x-6 lg:gap-x-10 xl:gap-x-16 gap-y-8 items-center justify-items-center w-full max-w-4xl relative overflow-visible">
                    
                    {/* Top Card: AGENDA TAHUNAN / FGP */}
                    <div className={`transition-all duration-500 ease-out col-start-2 row-start-1 w-full max-w-[220px] xl:max-w-[245px] z-25
                      ${isHubExpanded 
                        ? 'opacity-100 -translate-y-2 xl:-translate-y-4 scale-100 pointer-events-auto' 
                        : 'opacity-0 translate-y-12 scale-75 pointer-events-none'
                      }`}
                    >
                      <div 
                        onClick={() => setActiveTab('agenda')}
                        className="bg-white p-3.5 rounded-2xl border-2 border-brand-dark/20 shadow-md hover:border-brand-dark hover:shadow-lg transition-all duration-300 cursor-pointer relative overflow-hidden hover:scale-103 active:scale-97"
                      >
                        <span className="absolute top-2 right-2 text-[8px] font-black text-brand-dark bg-brand-light px-1 py-0.5 rounded border border-brand-dark/20">BUKA</span>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-7.5 h-7.5 rounded-lg bg-brand-light flex items-center justify-center text-brand-dark shrink-0">
                            <Calendar className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-brand-dark truncate">AGENDA TAHUNAN</h4>
                            <span className="text-[8px] text-slate-400 font-bold block leading-none">Macro Gov Plan</span>
                          </div>
                        </div>
                        <ul className="space-y-1 text-[9.5px] text-slate-600 font-semibold pl-1.5 border-l border-slate-100">
                          <li className="flex items-center gap-1"><span className="text-brand-gold font-bold">•</span> Kalender Triwulan</li>
                          <li className="flex items-center gap-1"><span className="text-brand-gold font-bold">•</span> Sinkronisasi Event</li>
                          <li className="flex items-center gap-1"><span className="text-brand-gold font-bold">•</span> Protokol Nasional</li>
                        </ul>
                      </div>
                    </div>
 
                    {/* Left Card: PROTOKOL / SOP & REGULASI */}
                    <div className={`transition-all duration-500 ease-out col-start-1 row-start-2 w-full max-w-[220px] xl:max-w-[245px] z-25
                      ${isHubExpanded 
                        ? 'opacity-100 -translate-x-2 xl:-translate-x-4 scale-100 pointer-events-auto' 
                        : 'opacity-0 translate-y-12 scale-75 pointer-events-none'
                      }`}
                    >
                      <div 
                        onClick={() => setActiveTab('profile')}
                        className="bg-white p-3.5 rounded-2xl border-2 border-brand-gold/20 shadow-md hover:border-brand-gold hover:shadow-lg transition-all duration-300 cursor-pointer relative overflow-hidden hover:scale-103 active:scale-97"
                      >
                        <span className="absolute top-2 right-2 text-[8px] font-black text-brand-gold bg-brand-accent px-1 py-0.5 rounded border border-brand-gold/20">BUKA</span>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-7.5 h-7.5 rounded-lg bg-brand-accent flex items-center justify-center text-brand-gold shrink-0">
                            <ScrollText className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-brand-gold truncate">PROTOKOL</h4>
                            <span className="text-[8px] text-slate-400 font-bold block leading-none">SOP &amp; Regulasi</span>
                          </div>
                        </div>
                        <ul className="space-y-1 text-[9px] text-slate-600 font-semibold pl-1.5 border-l border-slate-100">
                          <li className="flex items-center gap-1 truncate"><span className="text-brand-dark font-bold">•</span> UU No 9/2010, UU 24/2009</li>
                          <li className="flex items-center gap-1 truncate"><span className="text-brand-dark font-bold">•</span> Existing Pergub-Pro</li>
                          <li className="flex items-center gap-1 truncate"><span className="text-brand-dark font-bold">•</span> Pedoman</li>
                          <li className="flex items-center gap-1 truncate"><span className="text-brand-dark font-bold">•</span> SOP</li>
                        </ul>
                      </div>
                    </div>
 
                    {/* CENTRAL LOGO HUB EMBLEM */}
                    <div 
                      onMouseEnter={() => setIsHubExpanded(true)}
                      onClick={() => {
                        setIsHubExpanded(!isHubExpanded);
                        setDashboardPejabatFilter(null); // Clicking central emblem resets VIP filter!
                      }}
                      className={`col-start-2 row-start-2 z-10 size-32 md:size-36 rounded-full bg-gradient-to-br from-brand-dark to-slate-900 text-white flex flex-col items-center justify-center shadow-2xl border-4 border-brand-gold transition-all duration-500 select-none cursor-pointer
                        ${isHubExpanded ? 'scale-105 shadow-brand-gold/30 border-brand-gold' : 'scale-100 shadow-brand-gold/10'}
                      `}
                    >
                      <div className="absolute inset-0 rounded-full bg-brand-gold/20 animate-ping opacity-60" style={{ animationDuration: '3s' }} />
                      <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-white flex items-center justify-center p-1.5 shadow-inner shrink-0">
                        <img 
                          src="https://upload.wikimedia.org/wikipedia/commons/e/e1/Coat_of_arms_of_Banten.svg" 
                          alt="Logo Banten" 
                          className="w-full h-full object-contain"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <span className="font-serif font-extrabold text-[12px] md:text-[13px] tracking-widest text-white leading-none mt-1.5">PROAKTIF</span>
                      <span className="text-[6.5px] text-brand-light/90 font-bold font-sans tracking-widest uppercase mt-1 leading-none">Biro Adpim</span>
                    </div>
 
                    {/* Right Card: KOORDINASI */}
                    <div className={`transition-all duration-500 ease-out col-start-3 row-start-2 w-full max-w-[220px] xl:max-w-[245px] z-25
                      ${isHubExpanded 
                        ? 'opacity-100 translate-x-2 xl:translate-x-4 scale-100 pointer-events-auto' 
                        : 'opacity-0 -translate-x-12 scale-75 pointer-events-none'
                      }`}
                    >
                      <div 
                        onClick={() => setActiveTab('pejabat')}
                        className="bg-white p-3.5 rounded-2xl border-2 border-brand-dark/20 shadow-md hover:border-brand-dark hover:shadow-lg transition-all duration-300 cursor-pointer relative overflow-hidden hover:scale-103 active:scale-97"
                      >
                        <span className="absolute top-2 right-2 text-[8px] font-black text-brand-dark bg-brand-light px-1 py-0.5 rounded border border-brand-dark/20">BUKA</span>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-7.5 h-7.5 rounded-lg bg-brand-light flex items-center justify-center text-brand-dark shrink-0">
                            <Users className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-brand-dark truncate">KOORDINASI</h4>
                            <span className="text-[8px] text-slate-400 font-bold block leading-none">Sinergi Instansi</span>
                          </div>
                        </div>
                        <ul className="space-y-1 text-[9px] text-slate-600 font-semibold pl-1.5 border-l border-slate-100">
                          <li className="flex items-center gap-1 truncate"><span className="text-brand-gold font-bold">•</span> Forkopimda Sinergi</li>
                          <li className="flex items-center gap-1 truncate"><span className="text-brand-gold font-bold">•</span> Bupati / Walikota</li>
                          <li className="flex items-center gap-1 truncate"><span className="text-brand-gold font-bold">•</span> Instansi Vertikal</li>
                          <li className="flex items-center gap-1 truncate"><span className="text-brand-gold font-bold">•</span> Stakeholder</li>
                        </ul>
                      </div>
                    </div>
 
                    {/* Bottom Card: FASILITASI (Pintu Utama VIP) */}
                    <div className={`transition-all duration-500 ease-out col-span-3 col-start-1 row-start-3 w-full max-w-2xl z-25
                      ${isHubExpanded 
                        ? 'opacity-100 translate-y-2 xl:translate-y-4 scale-100 pointer-events-auto' 
                        : 'opacity-0 -translate-y-12 scale-75 pointer-events-none'
                      }`}
                    >
                      <div className="bg-white p-4 rounded-2xl border-2 border-brand-gold/20 shadow-md hover:border-brand-gold hover:shadow-lg transition-all duration-300 text-center">
                        <div className="flex items-center justify-center gap-2 mb-2.5">
                          <Briefcase className="w-4.5 h-4.5 text-brand-gold" />
                          <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-brand-dark">FASILITASI PIMPINAN (VIP CLIENT)</h4>
                        </div>
                        <p className="text-[9px] text-slate-500 font-bold mb-3">Pilih pimpinan di bawah untuk memfilter agenda kerja lembar kerja di bawah:</p>
                        
                        {/* 4 VIP buttons */}
                        <div className="grid grid-cols-4 gap-2">
                          {/* GUBERNUR */}
                          <button
                            type="button"
                            onClick={() => {
                              setDashboardPejabatFilter(dashboardPejabatFilter === 'PJB-001' ? null : 'PJB-001');
                              setTimeout(() => {
                                const element = document.getElementById('hub-vip-agenda-section');
                                if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }, 100);
                            }}
                            className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 text-[10px] font-extrabold transition cursor-pointer select-none
                              ${dashboardPejabatFilter === 'PJB-001'
                                ? 'bg-brand-dark text-white border-brand-dark shadow-md scale-102'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                              }`}
                          >
                            <div className="w-5 h-5 rounded-full bg-brand-gold text-white text-[8px] font-black flex items-center justify-center shrink-0">
                              G
                            </div>
                            <span className="truncate">GUBERNUR</span>
                          </button>

                          {/* WAKIL GUBERNUR */}
                          <button
                            type="button"
                            onClick={() => {
                              setDashboardPejabatFilter(dashboardPejabatFilter === 'PJB-002' ? null : 'PJB-002');
                              setTimeout(() => {
                                const element = document.getElementById('hub-vip-agenda-section');
                                if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }, 100);
                            }}
                            className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 text-[10px] font-extrabold transition cursor-pointer select-none
                              ${dashboardPejabatFilter === 'PJB-002'
                                ? 'bg-brand-dark text-white border-brand-dark shadow-md scale-102'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                              }`}
                          >
                            <div className="w-5 h-5 rounded-full bg-brand-gold text-white text-[8px] font-black flex items-center justify-center shrink-0">
                              WG
                            </div>
                            <span className="truncate">WAKIL GUBERNUR</span>
                          </button>

                          {/* SEKDA */}
                          <button
                            type="button"
                            onClick={() => {
                              setDashboardPejabatFilter(dashboardPejabatFilter === 'PJB-003' ? null : 'PJB-003');
                              setTimeout(() => {
                                const element = document.getElementById('hub-vip-agenda-section');
                                if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }, 100);
                            }}
                            className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 text-[10px] font-extrabold transition cursor-pointer select-none
                              ${dashboardPejabatFilter === 'PJB-003'
                                ? 'bg-brand-dark text-white border-brand-dark shadow-md scale-102'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                              }`}
                          >
                            <div className="w-5 h-5 rounded-full bg-brand-gold text-white text-[8px] font-black flex items-center justify-center shrink-0">
                              SD
                            </div>
                            <span className="truncate">SEKDA</span>
                          </button>

                          {/* KETUA TP PKK */}
                          <button
                            type="button"
                            onClick={() => {
                              setDashboardPejabatFilter(dashboardPejabatFilter === 'PKK' ? null : 'PKK');
                              setTimeout(() => {
                                const element = document.getElementById('hub-vip-agenda-section');
                                if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }, 100);
                            }}
                            className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 text-[10px] font-extrabold transition cursor-pointer select-none
                              ${dashboardPejabatFilter === 'PKK'
                                ? 'bg-brand-dark text-white border-brand-dark shadow-md scale-102'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                              }`}
                          >
                            <div className="w-5 h-5 rounded-full bg-brand-gold text-white text-[8px] font-black flex items-center justify-center shrink-0">
                              PK
                            </div>
                            <span className="truncate">KETUA TP PKK</span>
                          </button>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Floating instructions overlay when NOT hovered */}
                  {!isHubExpanded && (
                    <div className="absolute inset-x-0 bottom-12 text-center pointer-events-none animate-bounce" style={{ animationDuration: '2.5s' }}>
                      <span className="text-[10px] bg-brand-dark text-white px-3.5 py-1.5 rounded-full font-bold shadow-md border border-brand-gold/30 tracking-wide inline-block">
                        ✨ Dekatkan kursor (Hover) di sini untuk membuka menu keprotokolan
                      </span>
                    </div>
                  )}
                </div>

                {/* --- 2. MOBILE & TABLET NON-OVERLAPPING STACKED LAYOUT (below xl) --- */}
                <div className="xl:hidden flex flex-col gap-5 py-2">
                  
                  {/* Small Brand Emblem Banner */}
                  <div className="flex items-center gap-3 p-3 bg-brand-dark/5 rounded-xl border border-brand-dark/10">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center p-1 shadow-inner shrink-0">
                      <img 
                        src="https://upload.wikimedia.org/wikipedia/commons/e/e1/Coat_of_arms_of_Banten.svg" 
                        alt="Logo Banten" 
                        className="w-full h-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="text-left">
                      <h4 className="text-xs font-bold text-brand-dark">PROAKTIF BIRO ADPIM</h4>
                      <p className="text-[9px] text-slate-500 font-bold leading-none">Banten Proactive Protocol &amp; VIP Secretariat</p>
                    </div>
                  </div>

                  {/* Functional Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Top Card: AGENDA TAHUNAN */}
                    <div 
                      onClick={() => setActiveTab('agenda')}
                      className="bg-white p-4 rounded-xl border-2 border-brand-dark/10 hover:border-brand-dark shadow-sm hover:shadow transition duration-200 cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded bg-brand-light flex items-center justify-center text-brand-dark">
                              <Calendar className="w-4 h-4" />
                            </div>
                            <h4 className="text-[10.5px] font-black uppercase text-brand-dark">AGENDA TAHUNAN</h4>
                          </div>
                          <span className="text-[8px] font-bold text-brand-dark bg-brand-light px-1.5 py-0.5 rounded">BUKA</span>
                        </div>
                        <ul className="space-y-0.5 text-[10px] text-slate-600 font-semibold pl-1.5 text-left">
                          <li><span className="text-brand-gold mr-1">•</span> Kalender Triwulan Daerah</li>
                          <li><span className="text-brand-gold mr-1">•</span> Sinkronisasi Event Makro</li>
                          <li><span className="text-brand-gold mr-1">•</span> Evaluasi Protokol Nasional</li>
                        </ul>
                      </div>
                    </div>

                    {/* Left Card: PROTOKOL */}
                    <div 
                      onClick={() => setActiveTab('profile')}
                      className="bg-white p-4 rounded-xl border-2 border-brand-gold/10 hover:border-brand-gold shadow-sm hover:shadow transition duration-200 cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded bg-brand-accent flex items-center justify-center text-brand-gold">
                              <ScrollText className="w-4 h-4" />
                            </div>
                            <h4 className="text-[10.5px] font-black uppercase text-brand-gold">PROTOKOL</h4>
                          </div>
                          <span className="text-[8px] font-bold text-brand-gold bg-brand-accent px-1.5 py-0.5 rounded">BUKA</span>
                        </div>
                        <ul className="space-y-0.5 text-[10px] text-slate-600 font-semibold pl-1.5 text-left">
                          <li><span className="text-brand-dark mr-1">•</span> UU No 9/2010, UU 24/2009</li>
                          <li><span className="text-brand-dark mr-1">•</span> Existing Pergub-Pro</li>
                          <li><span className="text-brand-dark mr-1">•</span> Pedoman &amp; SOP</li>
                        </ul>
                      </div>
                    </div>

                    {/* Right Card: KOORDINASI */}
                    <div 
                      onClick={() => setActiveTab('pejabat')}
                      className="bg-white p-4 rounded-xl border-2 border-brand-dark/10 hover:border-brand-dark shadow-sm hover:shadow transition duration-200 cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded bg-brand-light flex items-center justify-center text-brand-dark">
                              <Users className="w-4 h-4" />
                            </div>
                            <h4 className="text-[10.5px] font-black uppercase text-brand-dark">KOORDINASI</h4>
                          </div>
                          <span className="text-[8px] font-bold text-brand-dark bg-brand-light px-1.5 py-0.5 rounded">BUKA</span>
                        </div>
                        <ul className="space-y-0.5 text-[10px] text-slate-600 font-semibold pl-1.5 text-left">
                          <li><span className="text-brand-gold mr-1">•</span> Forkopimda Sinergi</li>
                          <li><span className="text-brand-gold mr-1">•</span> Bupati / Walikota</li>
                          <li><span className="text-brand-gold mr-1">•</span> Instansi Vertikal &amp; Stakeholder</li>
                        </ul>
                      </div>
                    </div>

                    {/* Bottom Card: FASILITASI (Pintu Utama VIP) */}
                    <div id="fasilitasi-pimpinan-card" className="bg-white p-4 rounded-xl border-2 border-brand-gold/10 shadow-sm md:col-span-2 scroll-mt-20">
                      <div className="flex items-center gap-2 mb-2">
                        <Briefcase className="w-4 h-4 text-brand-gold" />
                        <h4 className="text-[10.5px] font-black uppercase text-brand-dark">FASILITASI PIMPINAN</h4>
                      </div>
                      <p className="text-[9px] text-slate-500 font-bold mb-3">Ketuk nama pimpinan untuk memfilter lembar kerja harian:</p>
                      
                      <div className="grid grid-cols-2 gap-2">
                        {/* GUBERNUR */}
                        <button
                          type="button"
                          onClick={() => {
                            setDashboardPejabatFilter(dashboardPejabatFilter === 'PJB-001' ? null : 'PJB-001');
                            setTimeout(() => {
                              const element = document.getElementById('hub-vip-agenda-section');
                              if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }, 100);
                          }}
                          className={`px-2.5 py-1.5 rounded-lg border flex items-center gap-1.5 text-[10px] font-bold transition cursor-pointer select-none
                            ${dashboardPejabatFilter === 'PJB-001'
                              ? 'bg-brand-dark text-white border-brand-dark shadow-sm'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                        >
                          <div className="w-4 h-4 rounded-full bg-brand-gold text-white text-[8px] font-black flex items-center justify-center shrink-0">
                            G
                          </div>
                          <span className="truncate">GUBERNUR</span>
                        </button>

                        {/* WGUB */}
                        <button
                          type="button"
                          onClick={() => {
                            setDashboardPejabatFilter(dashboardPejabatFilter === 'PJB-002' ? null : 'PJB-002');
                            setTimeout(() => {
                              const element = document.getElementById('hub-vip-agenda-section');
                              if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }, 100);
                          }}
                          className={`px-2.5 py-1.5 rounded-lg border flex items-center gap-1.5 text-[10px] font-bold transition cursor-pointer select-none
                            ${dashboardPejabatFilter === 'PJB-002'
                              ? 'bg-brand-dark text-white border-brand-dark shadow-sm'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                        >
                          <div className="w-4 h-4 rounded-full bg-brand-gold text-white text-[8px] font-black flex items-center justify-center shrink-0">
                            WG
                          </div>
                          <span className="truncate">WAKIL GUBERNUR</span>
                        </button>

                        {/* SEKDA */}
                        <button
                          type="button"
                          onClick={() => {
                            setDashboardPejabatFilter(dashboardPejabatFilter === 'PJB-003' ? null : 'PJB-003');
                            setTimeout(() => {
                              const element = document.getElementById('hub-vip-agenda-section');
                              if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }, 100);
                          }}
                          className={`px-2.5 py-1.5 rounded-lg border flex items-center gap-1.5 text-[10px] font-bold transition cursor-pointer select-none
                            ${dashboardPejabatFilter === 'PJB-003'
                              ? 'bg-brand-dark text-white border-brand-dark shadow-sm'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                        >
                          <div className="w-4 h-4 rounded-full bg-brand-gold text-white text-[8px] font-black flex items-center justify-center shrink-0">
                            SD
                          </div>
                          <span className="truncate">SEKDA</span>
                        </button>

                        {/* TP PKK */}
                        <button
                          type="button"
                          onClick={() => {
                            setDashboardPejabatFilter(dashboardPejabatFilter === 'PKK' ? null : 'PKK');
                            setTimeout(() => {
                              const element = document.getElementById('hub-vip-agenda-section');
                              if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }, 100);
                          }}
                          className={`px-2.5 py-1.5 rounded-lg border flex items-center gap-1.5 text-[10px] font-bold transition cursor-pointer select-none
                            ${dashboardPejabatFilter === 'PKK'
                              ? 'bg-brand-dark text-white border-brand-dark shadow-sm'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                        >
                          <div className="w-4 h-4 rounded-full bg-brand-gold text-white text-[8px] font-black flex items-center justify-center shrink-0">
                            PK
                          </div>
                          <span className="truncate">KETUA TP PKK</span>
                        </button>
                      </div>
                    </div>

                  </div>
                </div>

              </div>

              {/* Informative Stats Row Underneath */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-2xl px-4 pt-4">
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-2xs text-center">
                  <span className="block text-[8px] uppercase tracking-wider text-slate-400 font-extrabold">Total Agenda</span>
                  <span className="text-xl font-bold font-serif text-brand-dark mt-1 block">{agendas.length}</span>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-2xs text-center">
                  <span className="block text-[8px] uppercase tracking-wider text-slate-400 font-extrabold">Database Pejabat</span>
                  <span className="text-xl font-bold font-serif text-brand-dark mt-1 block">{pejabatList.length}</span>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-2xs text-center">
                  <span className="block text-[8px] uppercase tracking-wider text-slate-400 font-extrabold">Dokumen &amp; SOP</span>
                  <span className="text-xl font-bold font-serif text-brand-dark mt-1 block">{documents.length}</span>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-2xs text-center">
                  <span className="block text-[8px] uppercase tracking-wider text-slate-400 font-extrabold">Status Koordinasi</span>
                  <span className="text-xs font-extrabold text-emerald-600 bg-emerald-50 border border-emerald-200/50 px-2 py-0.5 rounded-full inline-block mt-2">AKTIF SINKRON</span>
                </div>
              </div>

              {/* C. VIP AGENDA MONITORING PANEL (DIRECT ON HUB PAGE - NO REDIRECT) */}
              <div id="hub-vip-agenda-section" className="w-full max-w-4xl bg-white rounded-2xl border-2 border-brand-gold/15 shadow-md p-5 mt-4 space-y-4 animate-fade-in scroll-mt-20 text-left">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-5 h-5 text-brand-gold" />
                      <h3 className="font-serif text-lg font-extrabold text-slate-900 uppercase tracking-wide">
                        Pemantauan Agenda &amp; Kategori VIP Pimpinan
                      </h3>
                    </div>
                    <p className="text-[11px] text-slate-500 font-bold mt-1">
                      Menampilkan agenda kerja pimpinan daerah beserta status kehadiran dan klasifikasi kategori secara real-time tanpa pengalihan halaman.
                    </p>
                  </div>
                  
                  {/* Select pimpinan directly inside the panel for double convenience */}
                  <div className="flex flex-wrap gap-1.5 bg-slate-100/80 p-1 rounded-xl border border-slate-200/60 w-full sm:w-auto shrink-0">
                    <button
                      type="button"
                      onClick={() => setDashboardPejabatFilter(null)}
                      className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-[10px] font-black transition cursor-pointer select-none text-center
                        ${!dashboardPejabatFilter 
                          ? 'bg-brand-dark text-white shadow-sm' 
                          : 'text-slate-600 hover:bg-slate-200/60'}`}
                    >
                      SEMUA
                    </button>
                    <button
                      type="button"
                      onClick={() => setDashboardPejabatFilter('PJB-001')}
                      className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-[10px] font-black transition cursor-pointer select-none text-center
                        ${dashboardPejabatFilter === 'PJB-001' 
                          ? 'bg-brand-dark text-white shadow-sm' 
                          : 'text-slate-600 hover:bg-slate-200/60'}`}
                    >
                      GUBERNUR
                    </button>
                    <button
                      type="button"
                      onClick={() => setDashboardPejabatFilter('PJB-002')}
                      className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-[10px] font-black transition cursor-pointer select-none text-center
                        ${dashboardPejabatFilter === 'PJB-002' 
                          ? 'bg-brand-dark text-white shadow-sm' 
                          : 'text-slate-600 hover:bg-slate-200/60'}`}
                    >
                      WGUB
                    </button>
                    <button
                      type="button"
                      onClick={() => setDashboardPejabatFilter('PJB-003')}
                      className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-[10px] font-black transition cursor-pointer select-none text-center
                        ${dashboardPejabatFilter === 'PJB-003' 
                          ? 'bg-brand-dark text-white shadow-sm' 
                          : 'text-slate-600 hover:bg-slate-200/60'}`}
                    >
                      SEKDA
                    </button>
                    <button
                      type="button"
                      onClick={() => setDashboardPejabatFilter('PKK')}
                      className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-[10px] font-black transition cursor-pointer select-none text-center
                        ${dashboardPejabatFilter === 'PKK' 
                          ? 'bg-brand-dark text-white shadow-sm' 
                          : 'text-slate-600 hover:bg-slate-200/60'}`}
                    >
                      TP PKK
                    </button>
                  </div>
                </div>

                {/* Filter Info bar */}
                <div className="bg-amber-50/50 border border-brand-gold/10 rounded-xl p-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-brand-gold animate-pulse" />
                    <span className="text-[11px] font-bold text-slate-800">
                      Aktif Memantau:{' '}
                      <span className="text-amber-700 font-extrabold uppercase">
                        {dashboardPejabatFilter === 'PJB-001' 
                          ? 'Gubernur Banten' 
                          : dashboardPejabatFilter === 'PJB-002' 
                          ? 'Wakil Gubernur Banten' 
                          : dashboardPejabatFilter === 'PJB-003' 
                          ? 'Sekretaris Daerah Banten' 
                          : dashboardPejabatFilter === 'PKK'
                          ? 'Ketua TP PKK Banten'
                          : 'Seluruh Pimpinan Banten'}
                      </span>
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">
                    Sistem ProAktif Protokol
                  </span>
                </div>
                           {/* Agendas list with categories and status - Formatted as table */}
                <div className="w-full">
                  {(() => {
                    const filteredHubAgendas = agendas.filter(evt => {
                      if (!dashboardPejabatFilter) return true;
                      if (dashboardPejabatFilter === 'PKK') {
                        return evt.prioritas === 'Rendah' || evt.kategori.toLowerCase().includes('pkk');
                      }
                      return evt.pesertaIds.some(pid => {
                        if (pid === dashboardPejabatFilter) return true;
                        const normPid = pid.replace(/^PJB-0*/i, 'PJB-');
                        const normFilter = dashboardPejabatFilter.replace(/^PJB-0*/i, 'PJB-');
                        if (normPid === normFilter) return true;
                        const pjb = pejabatList.find(p => p.id === pid || p.id.replace(/^PJB-0*/i, 'PJB-') === normPid);
                        if (pjb) {
                          const jab = pjb.jabatan.toLowerCase();
                          if ((dashboardPejabatFilter === 'PJB-001' || dashboardPejabatFilter === 'PJB-01') && jab.includes('gubernur') && !jab.includes('wakil')) return true;
                          if ((dashboardPejabatFilter === 'PJB-002' || dashboardPejabatFilter === 'PJB-02') && jab.includes('wakil')) return true;
                          if ((dashboardPejabatFilter === 'PJB-003' || dashboardPejabatFilter === 'PJB-03') && (jab.includes('sekretaris daerah') || jab.includes('sekda'))) return true;
                        }
                        return false;
                      });
                    });

                    if (filteredHubAgendas.length === 0) {
                      return (
                        <div className="py-12 text-center text-slate-400 italic text-xs font-bold bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                          Tidak ada agenda kerja pimpinan yang terdaftar sesuai filter ini.
                        </div>
                      );
                    }

                    return (
                      <>
                        {/* Desktop Spreadsheet Table View */}
                        <div className="hidden md:block overflow-x-auto border border-slate-200/80 rounded-xl shadow-xs">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-[#122c54] text-white border-b border-slate-200 font-bold text-[10px] uppercase tracking-wider font-sans">
                                <th className="py-3 px-4 text-center w-12">No</th>
                                <th className="py-3 px-4 w-32">Hari/Tgl</th>
                                <th className="py-3 px-4 w-24">Waktu</th>
                                <th className="py-3 px-4 min-w-[240px]">Acara/Kegiatan</th>
                                <th className="py-3 px-4 min-w-[185px]">Lokasi (Maps)</th>
                                <th className="py-3 px-4 w-36">Dresscode</th>
                                <th className="py-3 px-4 w-32">PIC</th>
                                <th className="py-3 px-4 w-36">Undangan (PDF)</th>
                                <th className="py-3 px-4 w-36">Crew Pengawal</th>
                                <th className="py-3 px-4 text-center w-36">Status RSVP</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-150 text-xs text-slate-800 font-bold bg-white">
                              {filteredHubAgendas.map((evt, idx) => {
                                let matchedStatus: StatusKehadiran = 'Menunggu';
                                if (dashboardPejabatFilter && dashboardPejabatFilter !== 'PKK') {
                                  matchedStatus = evt.kehadiran[dashboardPejabatFilter] || 'Menunggu';
                                } else if (evt.pesertaIds.length > 0) {
                                  matchedStatus = evt.kehadiran[evt.pesertaIds[0]] || 'Menunggu';
                                }

                                let statusLabel = '⏳ MENUNGGU';
                                let statusBg = 'bg-slate-50 text-slate-600 border-slate-200/60';
                                if (matchedStatus === 'Hadir') {
                                  statusLabel = '🔵 HADIR';
                                  statusBg = 'bg-blue-50 text-blue-700 border-blue-200/50';
                                } else if (matchedStatus === 'OTW') {
                                  statusLabel = '🟢 OTW';
                                  statusBg = 'bg-emerald-50 text-emerald-700 border-emerald-200/50';
                                } else if (matchedStatus === 'Tunda') {
                                  statusLabel = '⏳ TUNDA';
                                  statusBg = 'bg-amber-50 text-amber-700 border-amber-200/50';
                                } else if (matchedStatus === 'Batal' || evt.status === 'Dibatalkan') {
                                  statusLabel = '🛑 BATAL';
                                  statusBg = 'bg-rose-50 text-rose-700 border-rose-200/50';
                                } else if (matchedStatus === 'Diwakilkan') {
                                  statusLabel = '🟣 DIWAKILKAN';
                                  statusBg = 'bg-purple-50 text-purple-700 border-purple-200/50';
                                }

                                const dateObj = new Date(evt.tanggal);
                                const formattedDate = isNaN(dateObj.getTime())
                                  ? evt.tanggal
                                  : dateObj.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' });

                                let defaultCrewName = 'Tim Pendamping Adpim';
                                if (evt.prioritas === 'Tinggi') {
                                  defaultCrewName = '👮 Walpri POLRI + Tim Kawal';
                                } else if (evt.prioritas === 'Sedang') {
                                  defaultCrewName = '🚙 Tim Protokol Utama';
                                }

                                const hasDocs = evt.dokumenIds.length > 0;

                                return (
                                  <tr key={evt.id} className="hover:bg-slate-50/80 transition-colors">
                                    <td className="py-3 px-4 text-center text-slate-400 font-mono text-[11px]">{idx + 1}</td>
                                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">{formattedDate}</td>
                                    <td className="py-3 px-4 text-brand-medium whitespace-nowrap">{evt.jam} WIB</td>
                                    <td className="py-3 px-4">
                                      <p className="font-serif font-bold text-slate-900 leading-snug">{evt.judul}</p>
                                      <div className="flex gap-1.5 mt-1.5">
                                        <span className="text-[9px] text-brand-dark bg-brand-dark/5 px-2 py-0.5 rounded font-black uppercase font-mono tracking-wider">
                                          📂 {evt.kategori}
                                        </span>
                                        {evt.prioritas === 'Tinggi' && (
                                          <span className="text-[9px] text-red-700 bg-red-100 px-2 py-0.5 rounded font-extrabold uppercase tracking-wide animate-pulse">
                                            PENTING
                                          </span>
                                        )}
                                      </div>
                                    </td>
                                    <td className="py-3 px-4">
                                      <p className="text-slate-700 font-bold max-w-[180px] truncate" title={evt.tempat}>
                                        {evt.tempat}
                                      </p>
                                      <button
                                        type="button"
                                        onClick={() => window.open(`https://maps.google.com/?q=${encodeURIComponent(evt.tempat)}`, '_blank')}
                                        className="text-[9px] text-[#1a5c38] hover:underline flex items-center gap-0.5 mt-1 font-extrabold cursor-pointer"
                                      >
                                        <MapPin className="w-2.5 h-2.5 shrink-0" /> Peta Koordinat
                                      </button>
                                    </td>
                                    <td className="py-3 px-4 text-slate-500 font-semibold whitespace-nowrap">
                                      {evt.dresscode || 'PSL (Batik Sutera)'}
                                    </td>
                                    <td className="py-3 px-4 text-slate-500 font-semibold">
                                      {evt.pic || 'Biro Adpim'}
                                    </td>
                                    <td className="py-3 px-4">
                                      <span 
                                        onClick={() => alert(`Simulasi: Membuka Berkas Undangan Resmi ${hasDocs ? 'DOC-001' : 'Lampiran'} untuk acara: "${evt.judul}"`)}
                                        className="inline-flex items-center gap-1.5 bg-red-50 hover:bg-red-100 border border-red-200/80 text-red-700 px-2 py-1 rounded font-mono text-[9px] font-black cursor-pointer shadow-3xs hover:shadow-2xs transition"
                                      >
                                        <FileText className="w-3 h-3 text-red-500 shrink-0" />
                                        {evt.undangan || 'UNDANGAN.pdf'}
                                      </span>
                                    </td>
                                    <td className="py-3 px-4 text-slate-500 font-semibold whitespace-nowrap">
                                      {evt.crew || defaultCrewName}
                                    </td>
                                    <td className="py-3 px-4 text-center">
                                      <span className={`px-2.5 py-1 rounded-full border text-[9px] font-black inline-block tracking-wider shadow-3xs ${statusBg}`}>
                                        {statusLabel}
                                      </span>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>

                        {/* Mobile Stackable Cards View */}
                        <div className="block md:hidden divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white">
                          {filteredHubAgendas.map((evt, idx) => {
                            let matchedStatus: StatusKehadiran = 'Menunggu';
                            if (dashboardPejabatFilter && dashboardPejabatFilter !== 'PKK') {
                              matchedStatus = evt.kehadiran[dashboardPejabatFilter] || 'Menunggu';
                            } else if (evt.pesertaIds.length > 0) {
                              matchedStatus = evt.kehadiran[evt.pesertaIds[0]] || 'Menunggu';
                            }

                            let statusLabel = '⏳ MENUNGGU';
                            let statusBg = 'bg-slate-50 text-slate-600 border-slate-200/60';
                            if (matchedStatus === 'Hadir') {
                              statusLabel = '🔵 HADIR';
                              statusBg = 'bg-blue-50 text-blue-700 border-blue-200/50';
                            } else if (matchedStatus === 'OTW') {
                              statusLabel = '🟢 OTW';
                              statusBg = 'bg-emerald-50 text-emerald-700 border-emerald-200/50';
                            } else if (matchedStatus === 'Tunda') {
                              statusLabel = '⏳ TUNDA';
                              statusBg = 'bg-amber-50 text-amber-700 border-amber-200/50';
                            } else if (matchedStatus === 'Batal' || evt.status === 'Dibatalkan') {
                              statusLabel = '🛑 BATAL';
                              statusBg = 'bg-rose-50 text-rose-700 border-rose-200/50';
                            } else if (matchedStatus === 'Diwakilkan') {
                              statusLabel = '🟣 DIWAKILKAN';
                              statusBg = 'bg-purple-50 text-purple-700 border-purple-200/50';
                            }

                            const dateObj = new Date(evt.tanggal);
                            const formattedDate = isNaN(dateObj.getTime())
                              ? evt.tanggal
                              : dateObj.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });

                            let defaultCrewName = 'Tim Pendamping Adpim';
                            if (evt.prioritas === 'Tinggi') {
                              defaultCrewName = '👮 Walpri POLRI + Tim Kawal';
                            } else if (evt.prioritas === 'Sedang') {
                              defaultCrewName = '🚙 Tim Protokol Utama';
                            }

                            return (
                              <div key={evt.id} className="p-4 space-y-3 hover:bg-slate-50/50 transition-colors text-left">
                                <div className="flex justify-between items-start gap-2">
                                  <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="text-[10px] font-mono text-slate-400 font-bold">#{idx + 1}</span>
                                      <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">{formattedDate}</span>
                                      <span className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded font-bold">{evt.jam} WIB</span>
                                    </div>
                                    <h4 className="font-serif font-bold text-slate-900 text-sm leading-snug">{evt.judul}</h4>
                                  </div>
                                  <span className={`px-2 py-0.5 rounded-full border text-[9px] font-black shrink-0 tracking-wider ${statusBg}`}>
                                    {statusLabel}
                                  </span>
                                </div>

                                <div className="grid grid-cols-2 gap-3 text-[11px] text-slate-600 pt-1.5 border-t border-slate-100 font-semibold">
                                  <div className="space-y-1">
                                    <p className="text-[9px] text-slate-400 uppercase tracking-wide">📂 KATEGORI</p>
                                    <p className="text-slate-800 truncate">{evt.kategori}</p>
                                  </div>
                                  <div className="space-y-1">
                                    <p className="text-[9px] text-slate-400 uppercase tracking-wide">📍 TEMPAT</p>
                                    <p className="text-slate-800 truncate">{evt.tempat}</p>
                                  </div>
                                  <div className="space-y-1">
                                    <p className="text-[9px] text-slate-400 uppercase tracking-wide">👗 DRESSCODE</p>
                                    <p className="text-slate-800 truncate">{evt.dresscode || 'Batik Sutera'}</p>
                                  </div>
                                  <div className="space-y-1">
                                    <p className="text-[9px] text-slate-400 uppercase tracking-wide">📞 PIC / CREW</p>
                                    <p className="text-slate-800 truncate">{evt.pic || 'Adpim'} / {evt.crew || defaultCrewName}</p>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>
          )}

          {/* A. DASHBOARD VIEW TAB */}
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start animate-fade-in">
              
              {/* Left Column: Core Daily Itinerary Dashboard */}
              <div className="xl:col-span-3 xl:order-2 space-y-8">
              
              {/* Emergency Warning Card (Alert Merah Berkedip) */}
              {emergencyActive && (
                <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4.5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm animate-pulse-slow">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center shadow-md shrink-0">
                      <AlertTriangle className="w-6 h-6 text-white animate-bounce" />
                    </div>
                    <div>
                      <h3 className="text-red-800 font-extrabold uppercase text-xs tracking-wider">Mitigasi Darurat ({timeStr ? timeStr.split(' ')[0] : 'Aktif'})</h3>
                      <p className="text-sm text-red-700 font-bold mt-0.5">
                        {emergencyAgendas.length} agenda pimpinan daerah mendesak belum dikonfirmasi (kurang dari 30 menit)!
                      </p>
                      <p className="text-xs text-red-600/90 mt-0.5 leading-relaxed">
                        Mohon segera koordinasikan agar status pimpinan beralih dari <span className="font-bold underline">Menunggu</span>.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 shrink-0 w-full md:w-auto">
                    {emergencyAgendas.map(evt => {
                      const waitingPids = evt.pesertaIds.filter(id => evt.kehadiran[id] === 'Menunggu');
                      return waitingPids.map(pid => {
                        const pjb = pejabatList.find(p => p.id === pid);
                        if (!pjb) return null;
                        return (
                          <div key={`${evt.id}-${pid}`} className="bg-white/80 backdrop-blur-sm p-3 rounded-lg border border-red-100 flex items-center justify-between gap-4 text-xs shadow-sm">
                            <div className="min-w-0">
                              <p className="font-bold text-slate-800 truncate">{pjb.nama}</p>
                              <p className="text-[10px] text-slate-500 truncate max-w-[200px] font-medium">{evt.judul}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleSimulateWA(evt.judul, pjb.nama, pjb.noHP)}
                              className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg text-xs transition shadow-sm flex items-center gap-1.5 cursor-pointer shrink-0"
                            >
                              Hubungi WhatsApp
                            </button>
                          </div>
                        );
                      });
                    })}
                  </div>
                </div>
              )}               {/* KPI STATS CARD GRID */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                <div className="bg-white p-5 rounded-xl border border-slate-200/60 shadow-sm hover:shadow-md transition duration-300 flex items-center justify-between">
                  <div>
                    <span className="text-slate-400 block text-[10px] font-extrabold uppercase tracking-wider">Agenda Hari Ini</span>
                    <h3 className="text-3xl font-extrabold text-brand-dark mt-1">{todayAgendasCount}</h3>
                    <span className="text-[10px] text-brand-dark font-bold bg-brand-medium/10 px-2 py-0.5 rounded-full mt-2 inline-block">
                      {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-brand-medium/10 flex items-center justify-center text-brand-dark shadow-inner">
                    <Calendar className="w-6 h-6 text-brand-dark" />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200/60 shadow-sm hover:shadow-md transition duration-300 flex items-center justify-between">
                  <div>
                    <span className="text-slate-400 block text-[10px] font-extrabold uppercase tracking-wider">Sedang Berlangsung</span>
                    <h3 className="text-3xl font-extrabold text-blue-600 mt-1">
                      {agendas.filter(e => e.status === 'Berlangsung').length}
                    </h3>
                    <span className="text-[10px] text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded-full mt-2 inline-block animate-pulse">
                      Live Aktual
                    </span>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-600 shadow-inner">
                    <Clock className="w-6 h-6 text-blue-600" />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200/60 shadow-sm hover:shadow-md transition duration-300 flex items-center justify-between">
                  <div>
                    <span className="text-slate-400 block text-[10px] font-extrabold uppercase tracking-wider">Pejabat Aktif</span>
                    <h3 className="text-3xl font-extrabold text-brand-gold mt-1">
                      {pejabatList.filter(p => p.status === 'aktif').length}
                    </h3>
                    <span className="text-[10px] text-brand-medium font-bold bg-brand-medium/5 px-2 py-0.5 rounded-full mt-2 inline-block">
                      Total Roster
                    </span>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-brand-dark/10 flex items-center justify-center text-brand-gold shadow-inner">
                    <Users className="w-6 h-6 text-brand-gold" />
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200/60 shadow-sm hover:shadow-md transition duration-300 flex items-center justify-between">
                  <div>
                    <span className="text-slate-400 block text-[10px] font-extrabold uppercase tracking-wider">Arsip Dokumen</span>
                    <h3 className="text-3xl font-extrabold text-slate-700 mt-1">{documents.length}</h3>
                    <span className="text-[10px] text-brand-medium font-bold bg-brand-medium/5 px-2 py-0.5 rounded-full mt-2 inline-block">
                      Rundown &amp; Sambutan
                    </span>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-brand-dark/10 flex items-center justify-center text-slate-700 shadow-inner">
                    <FileText className="w-6 h-6 text-slate-700" />
                  </div>
                </div>

              </div>



              {/* C. BOTTOM DATA GRID PREVIEW (SPREADSHEET VIEW LAYOUT) */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-200 bg-slate-50/80 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h3 className="font-serif text-base font-bold text-slate-900">Lembar Kerja Fasilitasi Harian</h3>
                    <p className="text-xs text-slate-500 font-semibold mt-0.5">
                      Daftar agenda pimpinan daerah yang dikelola oleh sekretariat protokol provinsi.
                      {dashboardPejabatFilter && (
                        <span className="ml-1 text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded-full inline-block border border-amber-200/60 animate-pulse">
                          Difilter khusus: {dashboardPejabatFilter === 'PJB-001' ? 'Gubernur Banten' : dashboardPejabatFilter === 'PJB-002' ? 'Wakil Gubernur' : dashboardPejabatFilter === 'PJB-003' ? 'Sekda Provinsi' : 'Ketua TP PKK Banten'}
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {dashboardPejabatFilter && (
                      <button
                        type="button"
                        onClick={() => setDashboardPejabatFilter(null)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-extrabold transition cursor-pointer flex items-center gap-1"
                      >
                        Reset Filter
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDownloadPDF('dashboard')}
                      className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5 border border-blue-600"
                    >
                      <Download className="w-4 h-4" />
                      Unduh Ringkasan (PDF)
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('agenda')}
                      className="px-4 py-2 bg-blue-900 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4 text-white" />
                      Buat Agenda Baru
                    </button>
                  </div>
                </div>

                {(() => {
                  const filteredAgendas = agendas.filter(evt => {
                    if (!dashboardPejabatFilter) return true;
                    if (dashboardPejabatFilter === 'PKK') {
                      return evt.prioritas === 'Rendah' || evt.kategori.toLowerCase().includes('pkk');
                    }
                    return evt.pesertaIds.some(pid => {
                      if (pid === dashboardPejabatFilter) return true;
                      const normPid = pid.replace(/^PJB-0*/i, 'PJB-');
                      const normFilter = dashboardPejabatFilter.replace(/^PJB-0*/i, 'PJB-');
                      if (normPid === normFilter) return true;
                      const pjb = pejabatList.find(p => p.id === pid || p.id.replace(/^PJB-0*/i, 'PJB-') === normPid);
                      if (pjb) {
                        const jab = pjb.jabatan.toLowerCase();
                        if ((dashboardPejabatFilter === 'PJB-001' || dashboardPejabatFilter === 'PJB-01') && jab.includes('gubernur') && !jab.includes('wakil')) return true;
                        if ((dashboardPejabatFilter === 'PJB-002' || dashboardPejabatFilter === 'PJB-02') && jab.includes('wakil')) return true;
                        if ((dashboardPejabatFilter === 'PJB-003' || dashboardPejabatFilter === 'PJB-03') && (jab.includes('sekretaris daerah') || jab.includes('sekda'))) return true;
                      }
                      return false;
                    });
                  });

                  return (
                    <>
                      {/* Desktop Spreadsheet Table View */}
                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-[#122c54] text-white border-b border-slate-200 font-bold text-[10px] uppercase tracking-wider font-sans">
                              <th className="py-3 px-4 text-center w-12">No</th>
                              <th className="py-3 px-4 w-32">Hari/Tgl</th>
                              <th className="py-3 px-4 w-24">Waktu</th>
                              <th className="py-3 px-4 min-w-[240px]">Acara/Kegiatan</th>
                              <th className="py-3 px-4 min-w-[180px]">Lokasi (Maps)</th>
                              <th className="py-3 px-4 w-36">Dresscode</th>
                              <th className="py-3 px-4 w-32">PIC</th>
                              <th className="py-3 px-4 w-36">Undangan (PDF)</th>
                              <th className="py-3 px-4 w-36">Crew Pengawal</th>
                              <th className="py-3 px-4 text-center w-40">Status RSVP</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-xs text-slate-800 font-bold">
                            {filteredAgendas.length === 0 ? (
                              <tr>
                                <td colSpan={10} className="py-10 text-center text-slate-400 italic text-xs font-medium">
                                  Tidak ada agenda kerja yang terdaftar sesuai kriteria pencarian / filter ini.
                                </td>
                              </tr>
                            ) : (
                              filteredAgendas.map((evt, idx) => {
                                let matchedStatus: StatusKehadiran = 'Menunggu';
                                if (dashboardPejabatFilter && dashboardPejabatFilter !== 'PKK') {
                                  matchedStatus = evt.kehadiran[dashboardPejabatFilter] || 'Menunggu';
                                } else if (evt.pesertaIds.length > 0) {
                                  matchedStatus = evt.kehadiran[evt.pesertaIds[0]] || 'Menunggu';
                                }

                                let statusLabel = '⏳ TUNDA';
                                let statusBg = 'bg-amber-50 text-amber-800 border-amber-200';
                                if (matchedStatus === 'Hadir' || (matchedStatus as any) === 'Selesai') {
                                  statusLabel = '🔵 HADIR';
                                  statusBg = 'bg-blue-50 text-blue-800 border-blue-200';
                                } else if (matchedStatus === 'OTW') {
                                  statusLabel = '🟢 OTW';
                                  statusBg = 'bg-emerald-50 text-emerald-800 border-emerald-200';
                                } else if (matchedStatus === 'Batal' || evt.status === 'Dibatalkan') {
                                  statusLabel = '🛑 BATAL';
                                  statusBg = 'bg-rose-50 text-rose-800 border-rose-200';
                                }

                                const dateObj = new Date(evt.tanggal);
                                const formattedDate = isNaN(dateObj.getTime())
                                  ? evt.tanggal
                                  : dateObj.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' });

                                const hasDocs = evt.dokumenIds.length > 0;

                                let crewName = 'Tim Pendamping Adpim';
                                if (evt.prioritas === 'Tinggi') {
                                  crewName = '👮 Walpri POLRI + Tim Kawal';
                                } else if (evt.prioritas === 'Sedang') {
                                  crewName = '🚙 Tim Protokol Utama';
                                }

                                return (
                                  <tr key={evt.id} className="hover:bg-slate-50/60 transition-colors">
                                    <td className="py-3 px-4 text-center text-slate-400 font-mono text-[11px]">{idx + 1}</td>
                                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">{formattedDate}</td>
                                    <td className="py-3 px-4 text-brand-medium whitespace-nowrap">{evt.jam} WIB</td>
                                    <td className="py-3 px-4">
                                      <p className="font-serif font-bold text-slate-800 line-clamp-2 leading-snug">{evt.judul}</p>
                                      <div className="flex gap-1.5 mt-1">
                                        <span className="text-[9px] text-[#1a5c38] bg-[#1a5c38]/10 px-1.5 py-0.5 rounded font-bold uppercase">{evt.kategori}</span>
                                        {evt.prioritas === 'Tinggi' && (
                                          <span className="text-[9px] text-red-700 bg-red-100 px-1.5 py-0.5 rounded font-extrabold uppercase animate-pulse">PENTING</span>
                                        )}
                                      </div>
                                    </td>
                                    <td className="py-3 px-4">
                                      <p className="text-slate-600 line-clamp-1">{evt.tempat}</p>
                                      <button
                                        type="button"
                                        onClick={() => window.open(`https://maps.google.com/?q=${encodeURIComponent(evt.tempat)}`, '_blank')}
                                        className="text-[9px] text-[#1a5c38] hover:underline flex items-center gap-0.5 mt-0.5 font-bold cursor-pointer"
                                      >
                                        <MapPin className="w-2.5 h-2.5" /> Peta Koordinat
                                      </button>
                                    </td>
                                    <td className="py-3 px-4 text-slate-500 font-medium whitespace-nowrap">{evt.dresscode || 'PSL (Batik Sutera)'}</td>
                                    <td className="py-3 px-4 text-slate-500 font-medium">{evt.pic || 'Biro Adpim (Staf Protokol Banten)'}</td>
                                    <td className="py-3 px-4">
                                      <span 
                                        onClick={() => alert(`Simulasi: Membuka Berkas Undangan Resmi ${hasDocs ? 'DOC-001' : 'Lampiran'} untuk acara: "${evt.judul}"`)}
                                        className="inline-flex items-center gap-1.5 bg-red-50 hover:bg-red-100 border border-red-200/80 text-red-700 px-2 py-1 rounded font-mono text-[9px] font-black cursor-pointer shadow-3xs hover:shadow-2xs transition"
                                      >
                                        <FileText className="w-3 h-3 text-red-500" />
                                        {evt.undangan || 'UNDANGAN.pdf'}
                                      </span>
                                    </td>
                                    <td className="py-3 px-4 text-slate-600 font-medium whitespace-nowrap">{evt.crew || crewName}</td>
                                    <td className="py-3 px-4 text-center">
                                      <span className={`px-2.5 py-1 rounded-full border text-[9px] font-black inline-block shadow-3xs tracking-wider ${statusBg}`}>
                                        {statusLabel}
                                      </span>
                                    </td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>

                      {/* Mobile Stackable Cards View */}
                      <div className="block md:hidden divide-y divide-slate-100">
                        {filteredAgendas.length === 0 ? (
                          <div className="py-10 text-center text-slate-400 italic text-xs font-medium px-4">
                            Tidak ada agenda kerja yang terdaftar sesuai kriteria pencarian / filter ini.
                          </div>
                        ) : (
                          filteredAgendas.map((evt, idx) => {
                            let matchedStatus: StatusKehadiran = 'Menunggu';
                            if (dashboardPejabatFilter && dashboardPejabatFilter !== 'PKK') {
                              matchedStatus = evt.kehadiran[dashboardPejabatFilter] || 'Menunggu';
                            } else if (evt.pesertaIds.length > 0) {
                              matchedStatus = evt.kehadiran[evt.pesertaIds[0]] || 'Menunggu';
                            }

                            let statusLabel = '⏳ TUNDA';
                            let statusBg = 'bg-amber-50 text-amber-800 border-amber-200';
                            if (matchedStatus === 'Hadir' || (matchedStatus as any) === 'Selesai') {
                              statusLabel = '🔵 HADIR';
                              statusBg = 'bg-blue-50 text-blue-800 border-blue-200';
                            } else if (matchedStatus === 'OTW') {
                              statusLabel = '🟢 OTW';
                              statusBg = 'bg-emerald-50 text-emerald-800 border-emerald-200';
                            } else if (matchedStatus === 'Batal' || evt.status === 'Dibatalkan') {
                              statusLabel = '🛑 BATAL';
                              statusBg = 'bg-rose-50 text-rose-800 border-rose-200';
                            }

                            const dateObj = new Date(evt.tanggal);
                            const formattedDate = isNaN(dateObj.getTime())
                              ? evt.tanggal
                              : dateObj.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' });

                            const hasDocs = evt.dokumenIds.length > 0;

                            let crewName = 'Tim Pendamping Adpim';
                            if (evt.prioritas === 'Tinggi') {
                              crewName = '👮 Walpri POLRI + Tim Kawal';
                            } else if (evt.prioritas === 'Sedang') {
                              crewName = '🚙 Tim Protokol Utama';
                            }

                            return (
                              <div key={evt.id} className="p-4 space-y-3 hover:bg-slate-50/50 transition-colors">
                                <div className="flex justify-between items-start gap-2">
                                  <div className="space-y-1">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="text-[10px] font-mono text-slate-400 font-bold">#{idx + 1}</span>
                                      <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">{formattedDate}</span>
                                      <span className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded font-bold">{evt.jam} WIB</span>
                                    </div>
                                    <h4 className="font-serif font-bold text-slate-900 text-sm leading-snug">{evt.judul}</h4>
                                  </div>
                                  <span className={`px-2 py-0.5 rounded-full border text-[9px] font-black shrink-0 ${statusBg}`}>
                                    {statusLabel}
                                  </span>
                                </div>

                                <div className="grid grid-cols-2 gap-3 text-[11px] text-slate-600 pt-1">
                                  <div className="space-y-0.5">
                                    <span className="block text-[9px] text-slate-400 font-extrabold uppercase tracking-wider">Lokasi</span>
                                    <span className="font-bold block text-slate-700 line-clamp-1">{evt.tempat}</span>
                                    <button
                                      type="button"
                                      onClick={() => window.open(`https://maps.google.com/?q=${encodeURIComponent(evt.tempat)}`, '_blank')}
                                      className="text-[9px] text-[#1a5c38] hover:underline flex items-center gap-0.5 mt-0.5 font-bold cursor-pointer"
                                    >
                                      <MapPin className="w-2.5 h-2.5" /> Lihat Peta
                                    </button>
                                  </div>
                                  <div className="space-y-0.5">
                                    <span className="block text-[9px] text-slate-400 font-extrabold uppercase tracking-wider">Dresscode</span>
                                    <span className="font-bold text-slate-700 block">{evt.dresscode || 'PSL (Batik Sutera)'}</span>
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3 text-[11px] text-slate-600 border-t border-slate-100 pt-2.5">
                                  <div className="space-y-0.5">
                                    <span className="block text-[9px] text-slate-400 font-extrabold uppercase tracking-wider">Crew Pengawal</span>
                                    <span className="font-bold text-slate-700 block truncate">{evt.crew || crewName}</span>
                                  </div>
                                  <div className="space-y-1">
                                    <span className="block text-[9px] text-slate-400 font-extrabold uppercase tracking-wider">Lampiran Undangan</span>
                                    <span 
                                      onClick={() => alert(`Simulasi: Membuka Berkas Undangan Resmi ${hasDocs ? 'DOC-001' : 'Lampiran'} untuk acara: "${evt.judul}"`)}
                                      className="inline-flex items-center gap-1 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 px-1.5 py-0.5 rounded font-mono text-[9px] font-bold cursor-pointer transition"
                                    >
                                      <FileText className="w-2.5 h-2.5 text-red-500" />
                                      {evt.undangan || 'UNDANGAN.pdf'}
                                    </span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                                  <span className="text-[9px] text-[#1a5c38] bg-[#1a5c38]/10 px-1.5 py-0.5 rounded font-bold uppercase">{evt.kategori}</span>
                                  {evt.prioritas === 'Tinggi' && (
                                    <span className="text-[9px] text-red-700 bg-red-100 px-1.5 py-0.5 rounded font-extrabold uppercase animate-pulse">PENTING</span>
                                  )}
                                  <span className="text-[9px] text-slate-400 font-bold ml-auto">PIC: {evt.pic || 'Biro Adpim Banten'}</span>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* D. INTERACTIVE SIMULATION & SYNCHRONIZATION CONSOLE (2-WAY SECURE ECOSYSTEM) */}
              <div className="bg-gradient-to-br from-slate-900 to-[#051a0f] text-white rounded-2xl border-2 border-[#d4af37]/30 shadow-lg p-5 lg:p-6 space-y-5 animate-fade-in">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-white/10">
                  <div>
                    <h3 className="font-serif text-base font-bold text-[#d4af37] flex items-center gap-2">
                      <ShieldAlert className="w-5 h-5 text-[#d4af37] animate-pulse" />
                      Konsol Sinkronisasi 2-Arah &amp; Enkripsi Keamanan Akun (Simulasi Real-Time)
                    </h3>
                    <p className="text-xs text-slate-300 font-medium">
                      Simulasikan pembaruan kata sandi pimpinan, integrasikan respons status kehadiran, serta uji sinkronisasi data 2-arah yang ramah lansia.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 bg-[#1a5c38]/40 border border-[#d4af37]/30 px-3 py-1.5 rounded-xl self-stretch md:self-auto justify-center">
                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#d4af37] font-mono">STATUS: SINKRONISASI AKTIF</span>
                  </div>
                </div>

                {/* Simulation & Security Grid Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Left & Middle Column: Presence Simulation */}
                  <div className="lg:col-span-2 space-y-4 border-r border-white/10 pr-0 lg:pr-6">
                    <h4 className="text-[11px] font-black uppercase text-[#d4af37] tracking-wider mb-2">Simulasi Kehadiran Pimpinan</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      {/* Step 1 */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-extrabold uppercase text-slate-300 tracking-wider">1. Pilih Agenda Kerja</label>
                        <select
                          id="sim-select-agenda"
                          className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-1 focus:ring-brand-gold font-bold text-[11px]"
                          onChange={(e) => setSimSelectedAgendaId(e.target.value)}
                          value={simSelectedAgendaId}
                        >
                          {agendas.map(evt => (
                            <option key={evt.id} value={evt.id}>
                              [{evt.jam}] {evt.judul.substring(0, 40)}...
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Step 2 */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-extrabold uppercase text-slate-300 tracking-wider">2. Pilih Pejabat / Pimpinan</label>
                        <select
                          id="sim-select-pejabat"
                          className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-1 focus:ring-brand-gold font-bold text-[11px]"
                          onChange={(e) => setSimSelectedPejabatId(e.target.value)}
                          value={simSelectedPejabatId}
                        >
                          {pejabatList.map(p => (
                            <option key={p.id} value={p.id}>
                              {p.nama.split(',')[0]}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Step 3 */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-extrabold uppercase text-slate-300 tracking-wider">3. Kirim Status (Instan)</label>
                        <div className="grid grid-cols-5 gap-1">
                          <button
                            type="button"
                            onClick={() => handleTriggerSimulatePresence('Hadir')}
                            className="py-2.5 bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/30 hover:border-emerald-500 text-emerald-400 hover:text-white rounded-xl font-bold transition flex flex-col items-center justify-center cursor-pointer"
                            title="Simulasi HADIR"
                          >
                            <span className="text-sm">🔵</span>
                            <span className="text-[8px] mt-0.5 uppercase tracking-tighter">Hadir</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleTriggerSimulatePresence('OTW')}
                            className="py-2.5 bg-sky-600/20 hover:bg-sky-600 border border-sky-500/30 hover:border-sky-500 text-sky-400 hover:text-white rounded-xl font-bold transition flex flex-col items-center justify-center cursor-pointer"
                            title="Simulasi OTW"
                          >
                            <span className="text-sm">🟢</span>
                            <span className="text-[8px] mt-0.5 uppercase tracking-tighter">OTW</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleTriggerSimulatePresence('Tunda')}
                            className="py-2.5 bg-amber-600/20 hover:bg-amber-600 border border-amber-500/30 hover:border-amber-500 text-amber-400 hover:text-white rounded-xl font-bold transition flex flex-col items-center justify-center cursor-pointer"
                            title="Simulasi TUNDA"
                          >
                            <span className="text-sm">⏳</span>
                            <span className="text-[8px] mt-0.5 uppercase tracking-tighter">Tunda</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleTriggerSimulatePresence('Diwakilkan')}
                            className="py-2.5 bg-purple-600/20 hover:bg-purple-600 border border-purple-500/30 hover:border-purple-500 text-purple-400 hover:text-white rounded-xl font-bold transition flex flex-col items-center justify-center cursor-pointer"
                            title="Simulasi WAKIL"
                          >
                            <span className="text-sm">🟣</span>
                            <span className="text-[8px] mt-0.5 uppercase tracking-tighter">Wakil</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleTriggerSimulatePresence('Batal')}
                            className="py-2.5 bg-rose-600/20 hover:bg-rose-600 border border-rose-500/30 hover:border-rose-500 text-rose-400 hover:text-white rounded-xl font-bold transition flex flex-col items-center justify-center cursor-pointer"
                            title="Simulasi BATAL"
                          >
                            <span className="text-sm">🔴</span>
                            <span className="text-[8px] mt-0.5 uppercase tracking-tighter">Batal</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Password Change Form */}
                  <div>
                    <h4 className="text-[11px] font-black uppercase text-[#d4af37] tracking-wider mb-2 flex items-center gap-1">
                      <span>🔒 Perubahan Kata Sandi (Simulasi)</span>
                    </h4>
                    <form onSubmit={handleSimulatePasswordChange} className="space-y-2 text-xs">
                      <div>
                        <input
                          type="password"
                          placeholder="Masukkan kata sandi saat ini"
                          value={simOldPassword}
                          onChange={(e) => setSimOldPassword(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 text-[10px] focus:outline-none focus:ring-1 focus:ring-brand-gold font-bold"
                          required
                        />
                      </div>
                      <div className="flex gap-1.5">
                        <input
                          type="password"
                          placeholder="Sandi baru"
                          value={simNewPassword}
                          onChange={(e) => setSimNewPassword(e.target.value)}
                          className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 text-[10px] focus:outline-none focus:ring-1 focus:ring-brand-gold font-bold"
                          required
                        />
                        <button
                          type="submit"
                          className="px-3 bg-amber-500 hover:bg-amber-600 text-slate-900 font-extrabold rounded-lg text-[10px] transition cursor-pointer shrink-0"
                        >
                          Simpan
                        </button>
                      </div>
                      {passwordChangeMessage && (
                        <p className={`text-[10px] font-bold ${passwordChangeMessage.isError ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`}>
                          {passwordChangeMessage.text}
                        </p>
                      )}
                    </form>
                  </div>

                </div>

                {/* Simulation Logs Feedback */}
                {simLogs.length > 0 && (
                  <div className="bg-slate-950/80 rounded-xl p-3.5 border border-white/5 font-mono text-[10px] text-slate-300 space-y-1.5 max-h-[120px] overflow-y-auto">
                    <p className="text-[#d4af37] font-bold mb-1 border-b border-white/5 pb-1 flex justify-between items-center">
                      <span>📜 LOG SINKRONISASI SISTEM (SIMULASI SINKRON 2-ARAH):</span>
                      <button type="button" onClick={() => setSimLogs([])} className="text-rose-400 hover:underline">Hapus Logs</button>
                    </p>
                    {simLogs.map((log, idx) => (
                      <div key={idx} className="flex items-start gap-1">
                        <span className="text-[#d4af37] shrink-0">[{log.time}]</span>
                        <span className="text-emerald-400 shrink-0">➜</span>
                        <span className="break-all">{log.text}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* B. KALENDER PEMANTAUAN AGENDA (Interactive Calendar Widget) */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden p-6 space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-gray-150">
                  <div>
                    <h3 className="font-serif text-base font-bold text-brand-dark flex items-center gap-1.5">
                      <Calendar className="w-5 h-5 text-brand-gold" />
                      Kalender Pemantauan Agenda Bulanan
                    </h3>
                    <p className="text-xs text-gray-500">Tanggal dengan agenda dinas aktif ditandai secara visual. Klik untuk filter instan.</p>
                  </div>
                  
                  {/* Calendar Navigation Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (calendarMonth === 0) {
                          setCalendarMonth(11);
                          setCalendarYear(prev => prev - 1);
                        } else {
                          setCalendarMonth(prev => prev - 1);
                        }
                      }}
                      className="p-1.5 bg-slate-50 hover:bg-slate-100 text-gray-600 rounded-lg border border-gray-200 transition font-bold text-xs cursor-pointer"
                      title="Bulan Sebelumnya"
                    >
                      Sebelumnya
                    </button>
                    <span className="text-xs font-extrabold uppercase text-brand-dark px-3 font-serif tracking-tight bg-brand-gold/10 py-1.5 rounded-lg border border-brand-gold/20">
                      {[
                        "Januari", "Februari", "Maret", "April", "Mei", "Juni",
                        "Juli", "Agustus", "September", "Oktober", "November", "Desember"
                      ][calendarMonth]} {calendarYear}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (calendarMonth === 11) {
                          setCalendarMonth(0);
                          setCalendarYear(prev => prev + 1);
                        } else {
                          setCalendarMonth(prev => prev + 1);
                        }
                      }}
                      className="p-1.5 bg-slate-50 hover:bg-slate-100 text-gray-600 rounded-lg border border-gray-200 transition font-bold text-xs cursor-pointer"
                      title="Bulan Berikutnya"
                    >
                      Berikutnya
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                  {/* Left 7 Columns: Calendar Grid */}
                  <div className="md:col-span-7 space-y-4">
                    <div className="grid grid-cols-7 gap-1 text-center font-bold text-[10px] text-gray-400 uppercase tracking-widest font-mono">
                      <div>Min</div>
                      <div>Sen</div>
                      <div>Sel</div>
                      <div>Rab</div>
                      <div>Kam</div>
                      <div>Jum</div>
                      <div>Sab</div>
                    </div>

                    <div className="grid grid-cols-7 gap-1.5">
                      {/* Blank padding days for first week of month */}
                      {Array.from({ length: new Date(calendarYear, calendarMonth, 1).getDay() }).map((_, i) => (
                        <div key={`blank-${i}`} className="aspect-square bg-slate-50/40 rounded-lg border border-dashed border-gray-100" />
                      ))}

                      {/* Days of current month */}
                      {Array.from({ length: new Date(calendarYear, calendarMonth + 1, 0).getDate() }).map((_, i) => {
                        const dayNum = i + 1;
                        const dateStr = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                        const dayAgendas = agendas.filter(evt => evt.tanggal === dateStr);
                        const isCurrentDay = dateStr === todayStr;
                        const isSelected = dateStr === selectedCalendarDateStr;

                        return (
                          <button
                            key={`day-${dayNum}`}
                            type="button"
                            onClick={() => setSelectedCalendarDateStr(selectedCalendarDateStr === dateStr ? null : dateStr)}
                            className={`aspect-square p-1 rounded-xl border flex flex-col justify-between text-left transition relative cursor-pointer group ${
                              isSelected
                                ? 'border-brand-dark bg-brand-dark text-white ring-2 ring-brand-gold/40 shadow-md'
                                : isCurrentDay
                                  ? 'border-[#d4af37] bg-brand-gold/15 text-brand-dark font-extrabold shadow-sm'
                                  : dayAgendas.length > 0
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900 font-bold hover:bg-emerald-100'
                                    : 'border-gray-200/50 hover:bg-slate-50 text-slate-700'
                            }`}
                          >
                            <span className={`text-xs ${isSelected ? 'text-brand-gold font-extrabold' : ''}`}>{dayNum}</span>
                            
                            {dayAgendas.length > 0 && (
                              <div className="flex items-center gap-0.5 justify-end w-full">
                                <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-brand-gold' : 'bg-emerald-600'}`} />
                                <span className={`text-[8px] font-mono leading-none ${isSelected ? 'text-white' : 'text-emerald-800'}`}>
                                  {dayAgendas.length}a
                                </span>
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right 5 Columns: Selected Day Schedule Preview */}
                  <div className="md:col-span-5 bg-slate-50 rounded-2xl border border-gray-200/80 p-5 space-y-4">
                    <div className="border-b border-gray-200 pb-2 flex items-center justify-between">
                      <h4 className="font-serif font-bold text-xs text-slate-800 uppercase tracking-tight">
                        Agenda Tanggal Terpilih:
                      </h4>
                      {selectedCalendarDateStr && (
                        <button
                          type="button"
                          onClick={() => setSelectedCalendarDateStr(null)}
                          className="text-[9px] text-red-600 font-bold uppercase hover:underline cursor-pointer"
                        >
                          Bersihkan
                        </button>
                      )}
                    </div>

                    {selectedCalendarDateStr ? (
                      <div className="space-y-3">
                        <p className="text-[10px] font-bold text-brand-medium font-mono">
                          📅 {new Date(selectedCalendarDateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                        
                        {agendas.filter(evt => evt.tanggal === selectedCalendarDateStr).length === 0 ? (
                          <div className="p-8 bg-white border border-dashed border-gray-200 rounded-xl text-center text-gray-400 text-xs italic">
                            Tidak ada agenda pimpinan yang dijadwalkan pada tanggal ini.
                          </div>
                        ) : (
                          agendas
                            .filter(evt => evt.tanggal === selectedCalendarDateStr)
                            .map(evt => (
                              <div key={evt.id} className="bg-white p-3 rounded-xl border border-gray-200 shadow-3xs hover:border-[#1a5c38]/40 transition space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono text-[9px] font-extrabold text-[#d4af37] bg-brand-dark px-1.5 py-0.5 rounded leading-none uppercase">
                                    {evt.jam} WIB
                                  </span>
                                  <span className={`text-[8px] font-bold px-2 py-0.2 rounded font-mono ${
                                    evt.status === 'Selesai' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                                  }`}>
                                    {evt.status}
                                  </span>
                                </div>
                                <h5 className="font-serif font-bold text-[11px] text-gray-800 leading-snug">{evt.judul}</h5>
                                <p className="text-[9px] text-gray-400 truncate">📍 {evt.tempat}</p>
                              </div>
                            ))
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-10 text-center gap-2">
                        <span className="text-2xl">☝️</span>
                        <p className="text-xs text-gray-500 leading-normal">
                          Silakan klik tanggal yang disorot hijau di kalender untuk memantau agenda dinas pimpinan secara rinci.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              </div> {/* End of xl:col-span-3 */}

              {/* Right Column: SOP & Documents Access Side-Column */}
              <div className="xl:col-span-1 xl:order-1 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-5 xl:sticky xl:top-6 xl:max-h-[calc(100vh-3rem)] xl:overflow-y-auto">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="font-serif text-base font-extrabold text-brand-dark flex items-center gap-2">
                    <FileText className="w-5 h-5 text-brand-gold" />
                    SOP &amp; Pencarian Dokumen
                  </h3>
                  <p className="text-[11px] text-slate-500 font-bold mt-1 leading-relaxed">
                    Akses cepat panduan SOP keprotokolan resmi dan verifikasi berkas dokumen penunjang.
                  </p>
                </div>

                {/* Search Bar */}
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Cari SOP atau Dokumen..."
                    value={sideDocSearch}
                    onChange={(e) => setSideDocSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 font-bold focus:outline-none focus:ring-1 focus:ring-[#1a5c38] focus:bg-white transition-all"
                  />
                  {sideDocSearch && (
                    <button
                      onClick={() => setSideDocSearch('')}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Filter Badges */}
                <div className="flex flex-wrap gap-1">
                  {(['Semua', 'SOP', 'Rundown', 'Sambutan', 'Regulasi'] as const).map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setSideDocFilter(filter)}
                      className={`px-3 py-1 rounded-lg text-[10px] font-extrabold transition cursor-pointer select-none
                        ${sideDocFilter === filter
                          ? 'bg-blue-600 text-white shadow-3xs'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>

                {/* Document List */}
                <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                  {filteredDocs.length === 0 ? (
                    <p className="text-xs text-slate-400 italic text-center py-6 font-medium">
                      Dokumen tidak ditemukan
                    </p>
                  ) : (
                    filteredDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-3 rounded-xl border border-slate-100 hover:border-emerald-500/30 hover:bg-emerald-50/10 transition group"
                      >
                        <div className="flex items-start gap-3">
                          <div className={`p-2 rounded-lg ${
                            doc.type === 'SOP' || doc.type === 'Regulasi'
                              ? 'bg-amber-50 text-amber-600'
                              : 'bg-emerald-50 text-emerald-600'
                          } shrink-0`}>
                            {doc.type === 'SOP' ? (
                              <BookOpen className="w-4 h-4" />
                            ) : doc.type === 'Regulasi' ? (
                              <ShieldAlert className="w-4 h-4" />
                            ) : (
                              <FileText className="w-4 h-4" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="text-xs font-bold text-slate-800 truncate group-hover:text-brand-medium transition">
                              {doc.name}
                            </h4>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[9px] font-extrabold text-brand-gold bg-brand-gold/10 px-1.5 py-0.5 rounded uppercase">
                                {doc.type}
                              </span>
                              <span className="text-[9px] text-slate-400 font-bold font-mono">
                                {doc.size}
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-[9px] text-slate-400 font-bold">
                            Diunggah: {doc.uploadedAt}
                          </span>
                          <button
                            type="button"
                            onClick={() => alert(`[Unduh Berkas] Menyiapkan berkas "${doc.name}" (${doc.size}) untuk diunduh secara aman...`)}
                            className="inline-flex items-center gap-1 text-[9px] text-[#1a5c38] hover:text-emerald-700 font-extrabold cursor-pointer"
                          >
                            <Download className="w-3 h-3" /> Unduh PDF
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Footer Quick SOP Note */}
                <div className="p-3.5 bg-amber-50/50 rounded-xl border border-amber-500/10 text-amber-900 text-[11px] font-semibold flex gap-2">
                  <span className="text-amber-500">📌</span>
                  <p className="leading-normal">
                    <strong>Catatan Petunjuk:</strong> Pastikan Anda menggunakan regulasi keprotokolan <strong>UU No. 9 Tahun 2010</strong> dan pedoman rundowns resmi yang telah divalidasi oleh Biro Adpim Provinsi Banten.
                  </p>
                </div>
              </div>

            </div>
          )}

          {/* B. AGENDA & KEGIATAN WORKSPACE TAB */}
          {activeTab === 'agenda' && (
            <div className="space-y-6 animate-fade-in">
              
              {/* Filter and Command Header block */}
              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                  <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mr-2">Status</span>
                    {(['Semua', 'Hari Ini', 'Akan Datang', 'Berlangsung', 'Selesai', 'Dibatalkan'] as const).map(tab => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setAgendaFilter(tab)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          agendaFilter === tab
                            ? 'bg-brand-medium text-white shadow-sm'
                            : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-3 w-full md:w-auto shrink-0">
                    <div className="relative flex-1 md:w-64">
                      <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Cari judul kegiatan..."
                        value={agendaSearch}
                        onChange={(e) => setAgendaSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium focus:bg-white"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadPDF('agenda')}
                      className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer border border-blue-600"
                    >
                      <Download className="w-4 h-4" />
                      Unduh Ringkasan (PDF)
                    </button>
                    <button
                      type="button"
                      id="btn-open-create-agenda"
                      onClick={() => setShowAddAgendaModal(true)}
                      className="px-4 py-2 bg-blue-900 hover:bg-slate-900 text-white font-bold text-xs rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4 text-white" />
                      Buat Agenda Baru
                    </button>
                  </div>
                </div>

                {/* KLASIFIKASI PER PIMPINAN FILTER ROW */}
                <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row gap-2.5 sm:items-center">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider shrink-0 sm:mr-2">Klasifikasi Pimpinan:</span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAgendaPejabatFilter(null)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        agendaPejabatFilter === null
                          ? 'bg-[#122c54] text-white shadow-xs'
                          : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      Semua Pimpinan
                    </button>
                    {pejabatList.map(pjb => (
                      <button
                        key={pjb.id}
                        type="button"
                        onClick={() => setAgendaPejabatFilter(pjb.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                          agendaPejabatFilter === pjb.id
                            ? 'bg-[#d4af37]/15 text-[#8c6d12] border-[#d4af37] font-extrabold shadow-2xs'
                            : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border-gray-200/60'
                        }`}
                      >
                        <span className="w-2.5 h-2.5 rounded-full bg-brand-medium/35 text-[7px] font-black flex items-center justify-center text-brand-dark shrink-0">
                          {pjb.inisial}
                        </span>
                        <span className="truncate">{pjb.nama.split(',')[0]}</span>
                        <span className="text-[9px] opacity-75 font-mono">({pjb.inisial})</span>
                      </button>
                    ))}
                    {/* Add extra button for TP PKK to match dashboard classification */}
                    <button
                      type="button"
                      onClick={() => setAgendaPejabatFilter('PKK')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                        agendaPejabatFilter === 'PKK'
                          ? 'bg-[#d4af37]/15 text-[#8c6d12] border-[#d4af37] font-extrabold shadow-2xs'
                          : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border-gray-200/60'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-brand-medium/35 text-[7px] font-black flex items-center justify-center text-brand-dark shrink-0">
                        PK
                      </span>
                      <span>TP PKK Banten</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* LIST OF AGENDA CARDS */}
              <div className="grid grid-cols-1 gap-6">
                {(() => {
                  const filtered = agendas.filter(evt => {
                    const matchSearch = evt.judul.toLowerCase().includes(agendaSearch.toLowerCase()) || evt.tempat.toLowerCase().includes(agendaSearch.toLowerCase());
                    const isToday = evt.tanggal === todayStr;
                    
                    // Match the leader filter if active
                    let matchPejabat = true;
                    if (agendaPejabatFilter) {
                      if (agendaPejabatFilter === 'PKK') {
                        matchPejabat = evt.prioritas === 'Rendah' || evt.kategori.toLowerCase().includes('pkk');
                      } else {
                        matchPejabat = evt.pesertaIds.includes(agendaPejabatFilter);
                      }
                    }
                    
                    if (agendaFilter === 'Hari Ini') return isToday && matchSearch && matchPejabat;
                    if (agendaFilter === 'Semua') return matchSearch && matchPejabat;
                    return evt.status === agendaFilter && matchSearch && matchPejabat;
                  });

                  if (filtered.length === 0) {
                    return (
                      <div className="bg-white p-12 rounded-2xl border border-gray-100 text-center space-y-3">
                        <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
                        <h4 className="text-sm font-bold text-slate-800">Tidak Ada Agenda Ditemukan</h4>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto">
                          Tidak ada agenda kerja pimpinan yang terdaftar sesuai dengan klasifikasi pimpinan dan filter status yang Anda pilih.
                        </p>
                        {(agendaPejabatFilter || agendaFilter !== 'Semua' || agendaSearch) && (
                          <button
                            type="button"
                            onClick={() => {
                              setAgendaPejabatFilter(null);
                              setAgendaFilter('Semua');
                              setAgendaSearch('');
                            }}
                            className="text-xs text-brand-medium hover:text-brand-dark font-extrabold underline transition"
                          >
                            Reset Semua Filter
                          </button>
                        )}
                      </div>
                    );
                  }

                  return filtered.map(evt => {
                    const isChatOpen = expandedChatId === evt.id;

                    return (
                      <div 
                        key={evt.id} 
                        id={`agenda-card-${evt.id}`}
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition duration-300 overflow-hidden"
                      >
                        <div className="p-6 flex flex-col lg:flex-row justify-between items-start gap-6">
                          
                          {/* Left core info details */}
                          <div className="space-y-3 flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2.5 py-0.5 bg-brand-dark/10 text-brand-dark text-[10px] font-bold rounded-md">
                                {evt.kategori}
                              </span>
                              <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-md border ${
                                evt.prioritas === 'Tinggi' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-gray-50 text-gray-500 border-gray-200'
                              }`}>
                                {evt.prioritas} Prioritas
                              </span>
                              <span className="text-gray-300 text-xs font-bold">|</span>
                              <span className="text-xs text-gray-500 font-bold">{evt.tanggal} • {evt.jam} WIB</span>
                            </div>

                            <h3 className="font-serif text-base lg:text-lg font-extrabold text-gray-900 leading-snug">
                              {evt.judul}
                            </h3>

                            <p className="text-xs text-gray-500 leading-relaxed max-w-2xl">
                              {evt.deskripsi}
                            </p>

                            <div className="flex gap-4 text-xs text-gray-600 flex-wrap pt-1">
                              <span className="flex items-center gap-1">
                                <MapPin className="w-4 h-4 text-brand-gold" />
                                <strong>Lokasi:</strong> {evt.tempat}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-4 h-4 text-brand-gold" />
                                <strong>Dresscode:</strong> {evt.dresscode}
                              </span>
                            </div>

                            {/* Attached files names bar */}
                            {evt.dokumenIds.length > 0 && (
                              <div className="pt-2 flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider shrink-0">Berkas Lampiran:</span>
                                {documents
                                  .filter(doc => evt.dokumenIds.includes(doc.id))
                                  .map(doc => (
                                    <button
                                      key={doc.id}
                                      onClick={() => alert(`[Simulasi Unduh] Mengunduh arsip ${doc.name}`)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-50 hover:bg-brand-medium/5 text-gray-700 hover:text-brand-medium border border-gray-200 hover:border-brand-medium/20 rounded-lg text-[10px] font-medium transition cursor-pointer"
                                    >
                                      <FileText className="w-3.5 h-3.5 text-brand-gold" />
                                      {doc.name}
                                    </button>
                                  ))}
                              </div>
                            )}

                            {/* Minutes/Notulensi Results Display */}
                            {evt.notulensi && (
                              <div className="mt-4 p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl space-y-2 text-xs animate-fade-in">
                                <div className="flex items-center justify-between">
                                  <span className="font-extrabold uppercase text-[9px] text-emerald-800 tracking-wider flex items-center gap-1">
                                    <FileText className="w-3.5 h-3.5 text-emerald-600" />
                                    Berkas Hasil Agenda &amp; Notulensi Rapat
                                  </span>
                                  <span className="text-[8px] bg-emerald-200 text-emerald-800 px-2 py-0.5 rounded-full font-bold font-mono">Arsip Digital Terbuku</span>
                                </div>
                                <p className="text-gray-700 font-medium italic leading-relaxed bg-white/60 p-2.5 rounded-lg border border-emerald-100/30">" {evt.notulensi.isi} "</p>
                                <div className="pt-2 border-t border-emerald-200/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-[10px] text-gray-500">
                                  <p>Pencatat: <span className="font-bold text-gray-700">{evt.notulensi.dikoordinasiOleh}</span> • Unggah: {evt.notulensi.uploadedAt}</p>
                                  {evt.notulensi.fileName && (
                                    <button
                                      type="button"
                                      onClick={() => alert(`[Unduhan Notulensi] Browser Anda mengunduh dokumen resmi: ${evt.notulensi?.fileName}`)}
                                      className="inline-flex items-center gap-1 px-2 py-1 bg-white hover:bg-emerald-100 text-emerald-800 font-bold border border-emerald-200 rounded transition cursor-pointer"
                                    >
                                      <Download className="w-3 h-3 text-brand-gold" />
                                      {evt.notulensi.fileName}
                                    </button>
                                  )}
                                </div>
                              </div>
                            )}

                          </div>

                          {/* Right side live roster status */}
                          <div className="w-full lg:w-80 p-4 bg-gray-50 rounded-xl border border-gray-100 flex flex-col gap-3 shrink-0">
                            <span className="text-[10px] font-extrabold text-brand-medium uppercase tracking-widest font-mono">Status Kehadiran Pimpinan</span>
                            
                            <div className="space-y-2">
                              {evt.pesertaIds.map(pid => {
                                const pjb = pejabatList.find(p => p.id === pid);
                                if (!pjb) return null;
                                const status = evt.kehadiran[pid] || 'Menunggu';

                                return (
                                  <div key={pid} className="flex flex-col p-2 bg-white rounded-lg border border-gray-200/60 shadow-2xs gap-1.5">
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center gap-2 min-w-0">
                                        <div className="w-6.5 h-6.5 rounded-full bg-brand-dark text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                                          {pjb.inisial}
                                        </div>
                                        <div className="min-w-0">
                                          <p className="text-xs font-bold text-gray-800 leading-tight truncate">{pjb.nama.split(',')[0]}</p>
                                          <p className="text-[9px] text-gray-400 truncate leading-none">{pjb.jabatan}</p>
                                        </div>
                                      </div>
                                      
                                      <div className="flex items-center gap-1.5 shrink-0">
                                        <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-lg ${getStatusColorClass(status)}`}>
                                          {status}
                                        </span>
                                        
                                        {/* Quick manual Override control */}
                                        <select
                                          value={status}
                                          id={`select-status-override-${evt.id}-${pid}`}
                                          onChange={(e) => {
                                            const nextStatus = e.target.value as StatusKehadiran;
                                            if (nextStatus === 'Diwakilkan') {
                                              setDelegationForm({ agendaId: evt.id, pejabatId: pid });
                                              setDelegationNama('');
                                              setDelegationJabatan('Kepala Bidang (Kabid)');
                                              setDelegationNoHP('+628123456789');
                                              setDelegationAlasan('Berhalangan karena menghadiri agenda dinas lain');
                                            } else {
                                              onUpdatePresence(evt.id, pid, nextStatus);
                                            }
                                          }}
                                          className="text-[10px] p-0.5 bg-gray-50 border border-gray-200 rounded text-gray-500 focus:outline-none focus:ring-1 focus:ring-brand-medium cursor-pointer"
                                          title="Ubah Status (Operator)"
                                        >
                                          <option value="Menunggu">Menunggu</option>
                                          <option value="Hadir">Hadir</option>
                                          <option value="OTW">OTW</option>
                                          <option value="Tunda">Tunda</option>
                                          <option value="Diwakilkan">Wakil</option>
                                          <option value="Batal">Batal</option>
                                        </select>
                                      </div>
                                    </div>

                                    {/* Delegation metadata summary for adjutants and protocols */}
                                    {status === 'Diwakilkan' && evt.delegasi?.[pid] && (
                                      <div className="p-2 bg-purple-50 text-[10px] text-purple-900 rounded-lg border border-purple-100 leading-normal animate-fade-in space-y-0.5">
                                        <div className="flex items-center justify-between">
                                          <span className="font-extrabold uppercase text-[9px] text-purple-800 tracking-wider">👤 Informasi Delegasi</span>
                                          <span className="text-[8px] bg-purple-200 text-purple-800 px-1 py-0.2 rounded font-bold font-mono">Kabid Roster</span>
                                        </div>
                                        <p className="font-bold">Nama Wakil: <span className="text-purple-700 font-extrabold">{evt.delegasi[pid].namaDelegasi}</span></p>
                                        <p>Jabatan: <span className="font-medium text-gray-700">{evt.delegasi[pid].jabatanDelegasi}</span></p>
                                        <p>Kontak WA: <span className="font-mono text-emerald-700 font-bold underline">{evt.delegasi[pid].noHPDelegasi}</span></p>
                                        {evt.delegasi[pid].alasan && (
                                          <p className="text-[9px] text-gray-500 italic mt-1 bg-white/70 p-1 rounded">" {evt.delegasi[pid].alasan} "</p>
                                        )}
                                      </div>
                                    )}

                                  </div>
                                );
                              })}
                            </div>

                            {/* Chat trigger buttons */}
                            <div className="space-y-1.5 mt-2">
                              <button
                                type="button"
                                id={`btn-open-chat-${evt.id}`}
                                onClick={() => setExpandedChatId(isChatOpen ? null : evt.id)}
                                className="w-full py-2 px-3 bg-brand-medium text-white hover:bg-brand-dark text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                              >
                                <MessageSquare className="w-4.5 h-4.5 text-white" />
                                Obrolan Grup Koordinasi ({evt.chat.length})
                              </button>

                              {evt.status !== 'Selesai' && evt.status !== 'Dibatalkan' && (
                                <button
                                  type="button"
                                  id={`btn-write-notulensi-${evt.id}`}
                                  onClick={() => {
                                    setNotulensiFormAgendaId(evt.id);
                                    setNotulensiIsi('');
                                    setNotulensiFileName(`notulensi_rapat_${evt.id.toLowerCase()}.pdf`);
                                    setNotulensiWriter('Siti Aminah (Protokoler Utama)');
                                  }}
                                  className="w-full py-2 px-3 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs border border-emerald-800"
                                >
                                  <FileSignature className="w-4.5 h-4.5 text-white" />
                                  Input Hasil &amp; Notulensi PDF
                                </button>
                              )}

                              {/* CRUD ACTIONS: Edit & Hapus */}
                              <div className="grid grid-cols-2 gap-2 mt-1">
                                <button
                                  type="button"
                                  onClick={() => handleEditAgenda(evt)}
                                  className="py-1.5 px-3 bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer shadow-xs"
                                >
                                  Edit Agenda
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (confirm(`Apakah Anda yakin ingin menghapus agenda "${evt.judul}"?`)) {
                                      onDeleteAgenda(evt.id);
                                    }
                                  }}
                                  className="py-1.5 px-3 bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer shadow-xs"
                                >
                                  Hapus Agenda
                                </button>
                              </div>
                            </div>
                          </div>

                        </div>

                        {/* EXPANDED COORDINATION CHAT DRAWER */}
                        {isChatOpen && (
                          <div className="px-6 pb-6 pt-2 bg-gray-50/70 border-t border-gray-100 animate-fade-in">
                            <span className="text-[10px] font-extrabold text-brand-medium uppercase tracking-widest font-mono block mb-2">Saluran Obrolan Koordinasi Teknis</span>
                            
                            <div className="bg-white border border-gray-150 rounded-xl overflow-hidden flex flex-col h-64 shadow-inner">
                              {/* Message logs */}
                              <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-gray-50/30">
                                {evt.chat.length === 0 ? (
                                  <p className="text-xs text-gray-400 italic text-center py-10">Belum ada obrolan untuk agenda ini. Mulai koordinasi...</p>
                                ) : (
                                  evt.chat.map(msg => {
                                    const isProtokol = msg.senderRole === 'Protokoler';
                                    return (
                                      <div key={msg.id} className={`flex flex-col max-w-[80%] ${isProtokol ? 'ml-auto items-end' : 'mr-auto items-start'}`}>
                                        <span className="text-[9px] text-gray-400 font-bold mb-0.5">{msg.senderName} ({msg.senderRole})</span>
                                        <div className={`p-2.5 rounded-2xl text-xs leading-relaxed ${
                                          isProtokol 
                                            ? 'bg-brand-medium text-white rounded-tr-none' 
                                            : msg.senderRole === 'Sistem'
                                              ? 'bg-amber-100 text-amber-900 font-bold border border-amber-200/40'
                                              : 'bg-white text-gray-800 border border-gray-200 rounded-tl-none shadow-2xs'
                                        }`}>
                                          {msg.message}
                                        </div>
                                        <span className="text-[8px] text-gray-400 mt-1 font-mono">{msg.timestamp}</span>
                                      </div>
                                    );
                                  })
                                )}
                                <div ref={el => chatScrollRefs.current[evt.id] = el} />
                              </div>

                              {/* Input panel */}
                              <div className="p-3 bg-gray-50 border-t border-gray-200/80 flex gap-2">
                                <input
                                  type="text"
                                  placeholder="Tulis instruksi protokol ke ajudan pimpinan..."
                                  value={chatInputs[evt.id] || ''}
                                  onChange={(e) => setChatInputs(prev => ({ ...prev, [evt.id]: e.target.value }))}
                                  onKeyDown={(e) => e.key === 'Enter' && handleSendChat(evt.id)}
                                  className="flex-1 px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSendChat(evt.id)}
                                  className="px-4 py-2 bg-brand-medium hover:bg-brand-dark text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                                >
                                  Kirim
                                </button>
                              </div>

                            </div>
                          </div>
                        )}

                      </div>
                    );
                  });
                })()}
              </div>

            </div>
          )}

          {/* C. PEJABAT DATABASE WORKSPACE TAB */}
          {activeTab === 'pejabat' && (
            <div className="space-y-6 animate-fade-in">
              
              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Cari pejabat (Nama, NIP, Jabatan)..."
                    value={pejabatSearch}
                    onChange={(e) => setPejabatSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium focus:bg-white"
                  />
                </div>

                <button
                  type="button"
                  id="btn-open-create-pejabat"
                  onClick={() => setShowAddPejabatModal(true)}
                  className="px-4 py-2 bg-brand-dark hover:bg-brand-medium text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-brand-gold" />
                  Tambah Pejabat Baru
                </button>
              </div>

              {/* Pejabat cards directory roster */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pejabatList
                  .filter(p => {
                    const searchLower = pejabatSearch.toLowerCase();
                    return p.nama.toLowerCase().includes(searchLower) || p.jabatan.toLowerCase().includes(searchLower) || p.nip.includes(searchLower);
                  })
                  .map(pjb => {
                    const isMutasiOpen = expandedMutasiPjbId === pjb.id;

                    return (
                      <div key={pjb.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition">
                        
                        <div className="p-6">
                          <div className="flex items-start gap-4 mb-4">
                            <div className="w-12 h-12 rounded-xl bg-brand-dark/15 border border-brand-gold/20 flex items-center justify-center text-brand-dark font-extrabold text-base shadow-sm shrink-0">
                              {pjb.inisial}
                            </div>
                            <div className="min-w-0">
                              <span className="text-[10px] font-bold text-brand-gold font-mono block uppercase">{pjb.id}</span>
                              <h4 className="font-serif font-bold text-sm text-gray-800 leading-snug">{pjb.nama}</h4>
                              <p className="text-xs font-semibold text-brand-medium mt-0.5">{pjb.jabatan}</p>
                            </div>
                          </div>

                          <div className="space-y-1.5 text-xs text-gray-500 border-t border-gray-100 pt-3.5">
                            <p><strong>NIP:</strong> <span className="font-mono text-gray-700">{pjb.nip}</span></p>
                            <p><strong>Golongan:</strong> <span className="text-gray-700">{pjb.golongan}</span></p>
                            <p><strong>No WhatsApp:</strong> <span className="font-mono text-gray-700">{pjb.noHP}</span></p>
                            <p className="flex items-center gap-1.5 flex-wrap">
                              <strong>Status:</strong>
                              {pjb.status === 'aktif' && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full border border-emerald-100">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
                                  AKTIF DINAS
                                </span>
                              )}
                              {pjb.status === 'pensiun' && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full border border-slate-200">
                                  <span className="w-1.5 h-1.5 rounded-full bg-slate-500 inline-block" />
                                  PURNAWIRAWAN / PENSIUN
                                </span>
                              )}
                              {pjb.status === 'mpp' && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-amber-50 text-amber-800 px-2.5 py-0.5 rounded-full border border-amber-200">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
                                  MPP (MASA PERSIAPAN PENSIUN)
                                </span>
                              )}
                              {pjb.status === 'nonaktif' && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-rose-50 text-rose-700 px-2.5 py-0.5 rounded-full border border-rose-200">
                                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 inline-block" />
                                  NONAKTIF / MUTASI
                                </span>
                              )}
                            </p>

                            {/* CRUD ACTIONS: Edit & Hapus Pejabat */}
                            <div className="flex gap-2 pt-3 mt-3 border-t border-gray-100">
                              <button
                                type="button"
                                onClick={() => handleEditPejabat(pjb)}
                                className="flex-1 py-1.5 px-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-[10px] rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
                              >
                                Edit Profil
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm(`Apakah Anda yakin ingin menghapus pejabat "${pjb.nama}" dari roster?`)) {
                                    onDeletePejabat(pjb.id);
                                  }
                                }}
                                className="flex-1 py-1.5 px-2 bg-red-600 hover:bg-red-700 text-white font-bold text-[10px] rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
                              >
                                Hapus Profil
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* MUTASI WORKSPACE ACCORDION */}
                        <div className="border-t border-gray-100 bg-gray-50/50">
                          <button
                            type="button"
                            id={`btn-toggle-mutasi-${pjb.id}`}
                            onClick={() => setExpandedMutasiPjbId(isMutasiOpen ? null : pjb.id)}
                            className="w-full px-5 py-3 flex items-center justify-between text-xs font-bold text-gray-700 hover:text-brand-medium hover:bg-gray-100/50 transition cursor-pointer"
                          >
                            <span className="flex items-center gap-1.5 text-[11px]">
                              <Briefcase className="w-3.5 h-3.5 text-brand-gold" />
                              Riwayat Jabatan &amp; Mutasi ({pjb.riwayatJabatan.length})
                            </span>
                            {isMutasiOpen ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                          </button>

                          {isMutasiOpen && (
                            <div className="p-4 bg-white border-t border-gray-100 space-y-3 text-xs animate-fade-in">
                              <div className="flex justify-between items-center pb-2 border-b border-gray-150">
                                <span className="text-[10px] font-extrabold text-brand-medium uppercase tracking-wider block font-mono">
                                  Daftar Riwayat Karir
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleAddMutasiClick(pjb)}
                                  className="px-2.5 py-1 bg-brand-dark hover:bg-brand-medium text-white text-[10px] font-bold rounded-lg flex items-center gap-1 cursor-pointer transition shadow-3xs border border-brand-gold/20"
                                >
                                  <Plus className="w-3 h-3 text-brand-gold" />
                                  Tambah Mutasi
                                </button>
                              </div>

                              {pjb.riwayatJabatan.length === 0 ? (
                                <p className="text-[10px] text-gray-400 italic text-center py-4 bg-slate-50 rounded-lg border border-gray-100">
                                  Belum ada riwayat mutasi tercatat untuk pejabat ini.
                                </p>
                              ) : (
                                pjb.riwayatJabatan.map((r, i) => (
                                  <div key={i} className="p-3 bg-gray-50 rounded-lg border border-gray-200 flex items-start gap-3 relative group">
                                    <div className="w-5 h-5 rounded-full bg-brand-medium/10 flex items-center justify-center text-brand-medium text-[9px] font-bold shrink-0 mt-0.5">
                                      {i + 1}
                                    </div>
                                    <div className="space-y-1 flex-1 min-w-0">
                                      <div className="flex justify-between items-center gap-2">
                                        <span className="font-mono text-[9px] text-brand-medium font-bold">{r.tanggal}</span>
                                        <span className="text-[9px] bg-brand-gold/20 text-brand-dark px-1.5 py-0.2 rounded font-semibold font-mono">SK Terbit</span>
                                      </div>
                                      <p className="text-gray-400 text-[10px]">Dari: <span className="text-gray-600 font-medium line-through">{r.dari}</span></p>
                                      <p className="text-gray-800 font-bold leading-tight">Ke: {r.ke}</p>
                                      <p className="text-[10px] text-gray-500 italic mt-0.5 bg-white/50 p-1 rounded border border-gray-150/40">"{r.keterangan}"</p>
                                      
                                      {/* Mini Action buttons for Mutasi CRUD */}
                                      <div className="flex justify-end gap-1.5 pt-2 border-t border-gray-200/50 mt-2 opacity-80 group-hover:opacity-100 transition-opacity">
                                        <button
                                          type="button"
                                          onClick={() => handleEditMutasiClick(pjb, i)}
                                          className="text-[9px] font-bold text-amber-600 hover:text-amber-700 hover:underline cursor-pointer"
                                        >
                                          Edit Record
                                        </button>
                                        <span className="text-gray-350">|</span>
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteMutasi(pjb, i)}
                                          className="text-[9px] font-bold text-red-600 hover:text-red-700 hover:underline cursor-pointer"
                                        >
                                          Hapus Record
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                          )}
                        </div>

                      </div>
                    );
                  })}
              </div>

            </div>
          )}

          {/* D. DOKUMEN & ARSIP ARCHIVE DESK TAB */}
          {activeTab === 'dokumen' && (
            <div className="space-y-6 animate-fade-in">
              
              <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mr-2">Tipe Dokumen</span>
                  {(['Semua', 'Rundown', 'Sambutan', 'Lampiran'] as const).map(tab => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setDocTypeFilter(tab)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        docTypeFilter === tab
                          ? 'bg-brand-medium text-white shadow-sm'
                          : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                  <div className="relative w-full md:w-64">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Cari nama dokumen..."
                      value={docSearch}
                      onChange={(e) => setDocSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium focus:bg-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenAddDocModal}
                    className="px-4 py-2 bg-brand-medium hover:bg-brand-dark text-white rounded-xl font-bold text-xs flex items-center gap-1.5 transition shrink-0 cursor-pointer shadow-xs"
                  >
                    <Plus className="w-4 h-4 text-brand-gold" />
                    + Unggah Dokumen Baru
                  </button>
                </div>
              </div>

              {/* Document table desk */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {(() => {
                  const filteredDocs = documents.filter(d => {
                    const matchSearch = d.name.toLowerCase().includes(docSearch.toLowerCase());
                    if (docTypeFilter === 'Semua') return matchSearch;
                    return d.type === docTypeFilter && matchSearch;
                  });

                  return (
                    <>
                      {/* Desktop View */}
                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-[#122c54] text-white border-b border-gray-100 text-xs font-bold uppercase tracking-wider font-mono">
                              <th className="p-4 pl-6">ID Dokumen</th>
                              <th className="p-4">Nama File Berkas</th>
                              <th className="p-4">Kategori Arsip</th>
                              <th className="p-4">Ukuran File</th>
                              <th className="p-4">Tanggal Unggah</th>
                              <th className="p-4 text-center pr-6">Tindakan</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100 text-xs">
                            {filteredDocs.length === 0 ? (
                              <tr>
                                <td colSpan={6} className="py-8 text-center text-gray-400 italic">
                                  Tidak ada dokumen yang ditemukan.
                                </td>
                              </tr>
                            ) : (
                              filteredDocs.map(doc => (
                                <tr key={doc.id} className="hover:bg-gray-50/40 transition">
                                  <td className="p-4 pl-6 font-mono text-[11px] font-bold text-gray-400">{doc.id}</td>
                                  <td className="p-4 font-bold text-gray-800">
                                    <div className="flex items-center gap-2">
                                      <FileText className="w-4.5 h-4.5 text-brand-gold shrink-0" />
                                      {doc.name}
                                    </div>
                                  </td>
                                  <td className="p-4">
                                    <span className="px-2.5 py-0.5 bg-brand-medium/5 text-brand-medium border border-brand-medium/10 rounded-md font-semibold text-[10px]">
                                      {doc.type}
                                    </span>
                                  </td>
                                  <td className="p-4 text-gray-500 font-medium">{doc.size}</td>
                                  <td className="p-4 text-gray-400 font-medium">{doc.uploadedAt}</td>
                                  <td className="p-4 text-center pr-6">
                                    <div className="flex items-center justify-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => handleOpenEditDocModal(doc)}
                                        className="px-3 py-1.5 bg-amber-50 hover:bg-amber-600 text-amber-700 hover:text-white rounded-lg border border-amber-200 transition-all font-bold text-[10px] flex items-center justify-center gap-1 cursor-pointer"
                                        title="Edit Judul & Kategori Dokumen"
                                      >
                                        <FileSignature className="w-3.5 h-3.5" />
                                        Edit Judul
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => alert(`[Unduhan Berkas] Dokumen "${doc.name}" siap diunduh oleh browser Anda secara instan.`)}
                                        className="px-3 py-1.5 bg-gray-100 hover:bg-brand-medium text-gray-700 hover:text-white rounded-lg transition-all font-bold text-[10px] flex items-center justify-center gap-1.5 cursor-pointer"
                                      >
                                        <Download className="w-3.5 h-3.5 text-brand-gold" />
                                        Unduh
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (confirm(`Apakah Anda yakin ingin menghapus berkas "${doc.name}"?`)) {
                                            onDeleteDocument(doc.id);
                                          }
                                        }}
                                        className="px-3 py-1.5 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white rounded-lg border border-red-200 transition-all font-bold text-[10px] flex items-center justify-center gap-1.5 cursor-pointer"
                                      >
                                        <Trash className="w-3.5 h-3.5" />
                                        Hapus
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>

                      {/* Mobile Card View */}
                      <div className="block md:hidden divide-y divide-gray-100">
                        {filteredDocs.length === 0 ? (
                          <div className="py-8 text-center text-gray-400 italic text-xs px-4">
                            Tidak ada dokumen yang ditemukan.
                          </div>
                        ) : (
                          filteredDocs.map(doc => (
                            <div key={doc.id} className="p-4 space-y-3 hover:bg-slate-50/50 transition-all">
                              <div className="flex justify-between items-start gap-2">
                                <div className="space-y-1">
                                  <span className="font-mono text-[9px] text-gray-400 font-bold">{doc.id}</span>
                                  <div className="flex items-center gap-2">
                                    <FileText className="w-4 h-4 text-brand-gold shrink-0" />
                                    <h4 className="font-sans font-bold text-gray-800 text-xs leading-snug">{doc.name}</h4>
                                  </div>
                                </div>
                                <span className="px-2 py-0.5 bg-brand-medium/5 text-brand-medium border border-brand-medium/10 rounded-md font-semibold text-[9px] shrink-0">
                                  {doc.type}
                                </span>
                              </div>

                              <div className="flex justify-between items-center text-[10px] text-gray-500 pt-1">
                                <div>
                                  <span className="text-gray-400">Ukuran: </span>
                                  <span className="font-semibold text-gray-700">{doc.size}</span>
                                </div>
                                <div>
                                  <span className="text-gray-400">Tanggal: </span>
                                  <span className="font-semibold text-gray-700">{doc.uploadedAt}</span>
                                </div>
                              </div>

                              <div className="flex items-center justify-end gap-2 pt-2.5 border-t border-gray-100">
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditDocModal(doc)}
                                  className="px-2.5 py-1 bg-amber-50 hover:bg-amber-600 text-amber-700 hover:text-white rounded-lg border border-amber-200 transition-all font-bold text-[10px] flex items-center justify-center gap-1 cursor-pointer"
                                >
                                  <FileSignature className="w-3 h-3" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => alert(`[Unduhan Berkas] Dokumen "${doc.name}" siap diunduh oleh browser Anda secara instan.`)}
                                  className="px-3 py-1.5 bg-gray-100 hover:bg-brand-medium text-gray-700 hover:text-white rounded-lg transition-all font-bold text-[10px] flex items-center justify-center gap-1 cursor-pointer"
                                >
                                  <Download className="w-3 h-3 text-brand-gold" />
                                  Unduh
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (confirm(`Apakah Anda yakin ingin menghapus berkas "${doc.name}"?`)) {
                                      onDeleteDocument(doc.id);
                                    }
                                  }}
                                  className="px-3 py-1.5 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white rounded-lg border border-red-200 transition-all font-bold text-[10px] flex items-center justify-center gap-1 cursor-pointer"
                                >
                                  <Trash className="w-3 h-3" />
                                  Hapus
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>

            </div>
          )}

          {/* E. PORTAL PROFILE & REGULASI BIRO ADPIM */}
          {activeTab === 'profile' && (
            <div className="space-y-6 animate-fade-in pb-12">
              
              {/* Header Overview Banner */}
              <div className="bg-gradient-to-r from-brand-dark to-[#1d4073] p-8 rounded-2xl border border-brand-gold/20 text-white shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-brand-gold/5 rounded-full blur-2xl -mr-20 -mt-20" />
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-gold/15 text-brand-gold rounded-full text-[10px] font-mono font-extrabold tracking-widest uppercase border border-brand-gold/20">
                      <Award className="w-3.5 h-3.5" /> Biro Administrasi Pimpinan Banten
                    </div>
                    <h2 className="font-serif text-2xl lg:text-3xl font-extrabold text-white leading-tight">
                      Portal Informasi, Regulasi, &amp; SOP Terintegrasi
                    </h2>
                    <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                      Sistem kompilasi resmi profil lembaga, visi misi, tata kelola kepemimpinan, regulasi undang-undang nasional, peraturan kemendagri, keputusan gubernur, dan Standard Operasional Prosedur (SOP) operasional kedeputian protokol Provinsi Banten.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="p-4 bg-white/5 rounded-xl border border-white/10 text-center">
                      <span className="block font-mono text-xl font-bold text-brand-gold">V.2026</span>
                      <span className="text-[9px] text-slate-300 uppercase tracking-wider font-bold">Latest Edition</span>
                    </div>
                    <div className="p-4 bg-white/5 rounded-xl border border-white/10 text-center">
                      <span className="block font-mono text-xl font-bold text-emerald-400">8 SOPs</span>
                      <span className="text-[9px] text-slate-300 uppercase tracking-wider font-bold">100% Validated</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Navigation Sub-Tabs */}
              <div className="flex border-b border-gray-200 bg-white p-2 rounded-xl border shadow-sm gap-2">
                <button
                  type="button"
                  onClick={() => setProfileSubTab('profil')}
                  className={`flex-1 py-3 px-4 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    profileSubTab === 'profil'
                      ? 'bg-brand-medium text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-brand-medium'
                  }`}
                >
                  <Building className="w-4 h-4" />
                  PROFIL LEMBAGA, VISI MISI &amp; TUPOKSI
                </button>
                <button
                  type="button"
                  onClick={() => setProfileSubTab('regulasi')}
                  className={`flex-1 py-3 px-4 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    profileSubTab === 'regulasi'
                      ? 'bg-brand-medium text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-brand-medium'
                  }`}
                >
                  <ScrollText className="w-4 h-4" />
                  REGULASI &amp; UNDANG-UNDANG KENEGARAAN
                </button>
                <button
                  type="button"
                  onClick={() => setProfileSubTab('sop')}
                  className={`flex-1 py-3 px-4 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    profileSubTab === 'sop'
                      ? 'bg-brand-medium text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-brand-medium'
                  }`}
                >
                  <FileCode className="w-4 h-4" />
                  SOP &amp; DOKUMEN PUBLIK DAERAH
                </button>
              </div>

              {/* SUB-TAB 1: PROFIL LEMBAGA (Visi Misi, Struktur, Tupoksi) */}
              {profileSubTab === 'profil' && (
                <div className="space-y-6 animate-fade-in">
                  
                  {/* Visi Misi & Tupoksi */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    
                    {/* Left: Visi Misi */}
                    <div className="lg:col-span-6 bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
                      <div>
                        <h3 className="font-serif text-lg font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
                          <Award className="w-5 h-5 text-brand-gold" />
                          Visi &amp; Misi Biro Administrasi Pimpinan
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">Landasan filosofis pelayanan keprotokolan dan komunikasi pimpinan daerah.</p>
                      </div>

                      <div className="p-5 bg-gradient-to-br from-blue-50/50 to-brand-light/20 rounded-xl border border-blue-100/50 relative overflow-hidden">
                        <span className="text-[9px] font-bold text-brand-medium tracking-wider uppercase bg-brand-light px-2 py-0.5 rounded-full border border-blue-200/50">Visi Utama</span>
                        <p className="font-serif italic font-bold text-slate-800 text-sm mt-3 leading-relaxed">
                          "Terwujudnya Pelayanan Administrasi Pimpinan yang Prima, Akuntabel, dan Profesional Menuju Banten yang Maju, Sejahtera, dan Berdaya Saing Tinggi."
                        </p>
                      </div>

                      <div className="space-y-4">
                        <span className="text-[9px] font-bold text-brand-dark tracking-wider uppercase bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">Misi Pembangunan</span>
                        
                        <div className="space-y-3 mt-2">
                          <div className="flex gap-3 items-start">
                            <div className="w-5 h-5 rounded-full bg-brand-gold text-brand-dark flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">1</div>
                            <p className="text-xs text-gray-700 leading-relaxed">
                              <strong>Fasilitasi Keprotokolan Prima:</strong> Menyelenggarakan fasilitasi keprotokolan dan penyediaan layanan akomodasi serta perjalanan dinas pimpinan daerah secara taktis, aman, dan berkelas nasional.
                            </p>
                          </div>
                          <div className="flex gap-3 items-start">
                            <div className="w-5 h-5 rounded-full bg-brand-gold text-brand-dark flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">2</div>
                            <p className="text-xs text-gray-700 leading-relaxed">
                              <strong>Komunikasi &amp; Publikasi Cerdas:</strong> Meningkatkan diseminasi informasi pembangunan, penyiapan naskah sambutan yang transformatif, dan hubungan kemitraan pers yang sehat dan transparan.
                            </p>
                          </div>
                          <div className="flex gap-3 items-start">
                            <div className="w-5 h-5 rounded-full bg-brand-gold text-brand-dark flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">3</div>
                            <p className="text-xs text-gray-700 leading-relaxed">
                              <strong>Digitalisasi Tata Kelola Agenda:</strong> Mengembangkan integrasi aplikasi penugasan digital (seperti ProAktif) guna meminimalkan konflik jadwal serta mempercepat koordinasi koordinat siber.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right: Tupoksi */}
                    <div className="lg:col-span-6 bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
                      <div>
                        <h3 className="font-serif text-lg font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
                          <Briefcase className="w-5 h-5 text-brand-medium" />
                          Tugas Pokok &amp; Fungsi (Tupoksi)
                        </h3>
                        <p className="text-xs text-slate-400 mt-1">Sesuai Peraturan Daerah tentang Struktur Organisasi dan Tata Kerja Sekretariat Daerah Banten.</p>
                      </div>

                      <div className="space-y-4">
                        <div className="p-4 bg-slate-50 rounded-xl border border-gray-200/50">
                          <h4 className="font-serif font-extrabold text-xs text-brand-dark uppercase tracking-wider mb-2">Tugas Pokok</h4>
                          <p className="text-xs text-gray-600 leading-relaxed">
                            Biro Administrasi Pimpinan mempunyai tugas melaksanakan penyiapan bahan perumusan kebijakan, koordinasi pelaksanaan tugas perangkat daerah, pemantauan dan evaluasi di bidang keprotokolan, komunikasi pimpinan, perencanaan program kerja, anggaran, kepegawaian, serta administrasi keuangan di lingkup Sekretariat Daerah Provinsi Banten.
                          </p>
                        </div>

                        <div className="p-4 bg-slate-50 rounded-xl border border-gray-200/50">
                          <h4 className="font-serif font-extrabold text-xs text-brand-dark uppercase tracking-wider mb-2">Fungsi Utama Biro Adpim</h4>
                          <ul className="space-y-2.5 text-xs text-gray-600 list-disc pl-4 leading-relaxed">
                            <li><strong>Fasilitasi Tata Upacara Resmi:</strong> Pengaturan tata tempat duduk, penempatan lambang negara, dan lagu kebangsaan bagi Gubernur, Wakil Gubernur, Sekda, dan Forkopimda dalam acara kenegaraan di Banten.</li>
                            <li><strong>Manajemen Perjalanan &amp; Tamu Daerah:</strong> Penjadwalan logistik kunker pimpinan ke luar daerah serta penyambutan kunjungan kerja resmi jajaran kementerian/lembaga VVIP ke wilayah KP3B.</li>
                            <li><strong>Penyiapan Naskah &amp; Pidato:</strong> Penyusunan rilis berita resmi pemerintah daerah, bahan presentasi pimpinan, transkrip sambutan, serta laporan berkala kinerja sekretariat daerah.</li>
                            <li><strong>Sinkronisasi Agenda Lintas Sektor:</strong> Konsolidasi jadwal harian pimpinan daerah dengan dinas teknis (OPD) dan instansi vertikal wilayah Banten agar penugasan tepat sasaran dan zero-overlap.</li>
                          </ul>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Struktur Organisasi visual */}
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
                    <div>
                      <h3 className="font-serif text-lg font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
                        <GitFork className="w-5 h-5 text-[#d4af37]" />
                        Struktur Organisasi Biro Administrasi Pimpinan Daerah Banten
                      </h3>
                      <p className="text-xs text-gray-500 mt-1">Hierarki kepengurusan formal pelaksana pelayanan pimpinan administrasi dan keprotokolan terpadu.</p>
                    </div>

                    <div className="bg-slate-950 p-4 sm:p-6 md:p-8 rounded-2xl text-white flex flex-col items-center justify-center overflow-hidden w-full max-w-full relative z-20 border border-brand-gold/15 shadow-inner">
                      <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center">
                        <svg viewBox="0 0 900 520" className="w-full h-auto max-h-[500px] object-contain relative z-20" xmlns="http://www.w3.org/2000/svg">
                          <defs>
                            <linearGradient id="gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#f59e0b" />
                              <stop offset="100%" stopColor="#b45309" />
                            </linearGradient>
                            <linearGradient id="header-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" stopColor="#1d4073" />
                              <stop offset="100%" stopColor="#0f172a" />
                            </linearGradient>
                            <linearGradient id="node-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" stopColor="#1e293b" />
                              <stop offset="100%" stopColor="#0f172a" />
                            </linearGradient>
                            <filter id="shadow" x="-5%" y="-5%" width="110%" height="110%">
                              <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#000" floodOpacity="0.4" />
                            </filter>
                          </defs>

                          {/* Connecting Lines */}
                          <line x1="450" y1="110" x2="450" y2="160" stroke="#d4af37" strokeWidth="3" strokeDasharray="2,2" opacity="0.8" />
                          <path d="M 170 160 L 730 160" fill="none" stroke="#d4af37" strokeWidth="3" opacity="0.8" />
                          <line x1="170" y1="160" x2="170" y2="210" stroke="#d4af37" strokeWidth="3" opacity="0.8" />
                          <line x1="450" y1="160" x2="450" y2="210" stroke="#d4af37" strokeWidth="3" opacity="0.8" />
                          <line x1="730" y1="160" x2="730" y2="210" stroke="#d4af37" strokeWidth="3" opacity="0.8" />

                          <line x1="170" y1="280" x2="170" y2="320" stroke="#d4af37" strokeWidth="2" strokeDasharray="3,3" opacity="0.6" />
                          <line x1="450" y1="280" x2="450" y2="320" stroke="#d4af37" strokeWidth="2" strokeDasharray="3,3" opacity="0.6" />
                          <line x1="730" y1="280" x2="730" y2="320" stroke="#d4af37" strokeWidth="2" strokeDasharray="3,3" opacity="0.6" />

                          {/* TOP NODE (Kepala Biro) */}
                          <g filter="url(#shadow)" cursor="pointer">
                            <rect x="275" y="10" width="350" height="100" rx="14" fill="url(#header-grad)" stroke="#d4af37" strokeWidth="2.5" />
                            <rect x="375" y="18" width="150" height="18" rx="9" fill="#d4af37" fillOpacity="0.2" stroke="#d4af37" strokeWidth="1" />
                            <text x="450" y="30" fill="#f59e0b" fontFamily="sans-serif" fontSize="9" fontWeight="bold" textAnchor="middle" letterSpacing="1.5">PIMPINAN TERTINGGI BIRO</text>
                            <text x="450" y="62" fill="#ffffff" fontFamily="serif" fontSize="15" fontWeight="bold" textAnchor="middle">H. Beni Ismail, S.STP, M.Si</text>
                            <text x="450" y="82" fill="#94a3b8" fontFamily="sans-serif" fontSize="10.5" fontWeight="medium" textAnchor="middle">Plt. Kepala Biro Administrasi Pimpinan Banten</text>
                            <text x="450" y="96" fill="#64748b" fontFamily="sans-serif" fontSize="8.5" textAnchor="middle">Sekretariat Daerah Provinsi Banten</text>
                          </g>

                          {/* BRANCH 1: Protokol (Left) */}
                          <g filter="url(#shadow)">
                            <rect x="50" y="210" width="240" height="70" rx="10" fill="url(#node-grad)" stroke="#60a5fa" strokeWidth="1.5" />
                            <text x="170" y="232" fill="#60a5fa" fontFamily="sans-serif" fontSize="9" fontWeight="bold" textAnchor="middle" letterSpacing="1">BAGIAN PROTOKOL</text>
                            <text x="170" y="254" fill="#ffffff" fontFamily="sans-serif" fontSize="13" fontWeight="bold" textAnchor="middle">Siti Aminah, S.IP</text>
                            <text x="170" y="270" fill="#94a3b8" fontFamily="sans-serif" fontSize="9.5" textAnchor="middle">Kepala Bagian Protokol</text>

                            <rect x="50" y="320" width="240" height="170" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1" />
                            <rect x="60" y="330" width="220" height="22" rx="4" fill="#1e293b" />
                            <text x="170" y="345" fill="#f1f5f9" fontFamily="sans-serif" fontSize="10" fontWeight="bold" textAnchor="middle">SUB-KOORDINATOR SUBSTANSI</text>
                            
                            <circle cx="70" cy="380" r="3" fill="#60a5fa" />
                            <text x="82" y="383" fill="#cbd5e1" fontFamily="sans-serif" fontSize="10.5">Acara &amp; Upacara Resmi</text>
                            <text x="82" y="396" fill="#64748b" fontFamily="sans-serif" fontSize="8.5">Tata Tempat &amp; Seremonial Negara</text>

                            <circle cx="70" cy="418" r="3" fill="#60a5fa" />
                            <text x="82" y="421" fill="#cbd5e1" fontFamily="sans-serif" fontSize="10.5">Tamu Daerah &amp; Pengawalan</text>
                            <text x="82" y="434" fill="#64748b" fontFamily="sans-serif" fontSize="8.5">Penyambutan VVIP &amp; Walpri Pimpinan</text>

                            <circle cx="70" cy="456" r="3" fill="#60a5fa" />
                            <text x="82" y="459" fill="#cbd5e1" fontFamily="sans-serif" fontSize="10.5">Perjalanan Dinas Pimpinan</text>
                            <text x="82" y="472" fill="#64748b" fontFamily="sans-serif" fontSize="8.5">Fasilitasi Kunker Dalam &amp; Luar Daerah</text>
                          </g>

                          {/* BRANCH 2: Komunikasi (Middle) */}
                          <g filter="url(#shadow)">
                            <rect x="330" y="210" width="240" height="70" rx="10" fill="url(#node-grad)" stroke="#34d399" strokeWidth="1.5" />
                            <text x="450" y="232" fill="#34d399" fontFamily="sans-serif" fontSize="9" fontWeight="bold" textAnchor="middle" letterSpacing="1">KOMUNIKASI PIMPINAN</text>
                            <text x="450" y="254" fill="#ffffff" fontFamily="sans-serif" fontSize="13" fontWeight="bold" textAnchor="middle">Dr. H. Ahmad Fauzi</text>
                            <text x="450" y="270" fill="#94a3b8" fontFamily="sans-serif" fontSize="9.5" textAnchor="middle">Kepala Bagian Komunikasi</text>

                            <rect x="330" y="320" width="240" height="170" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1" />
                            <rect x="340" y="330" width="220" height="22" rx="4" fill="#1e293b" />
                            <text x="450" y="345" fill="#f1f5f9" fontFamily="sans-serif" fontSize="10" fontWeight="bold" textAnchor="middle">SUB-KOORDINATOR SUBSTANSI</text>
                            
                            <circle cx="350" cy="380" r="3" fill="#34d399" />
                            <text x="362" y="383" fill="#cbd5e1" fontFamily="sans-serif" fontSize="10.5">Penyiapan Naskah &amp; Pidato</text>
                            <text x="362" y="396" fill="#64748b" fontFamily="sans-serif" fontSize="8.5">Sambutan, Makalah, &amp; Policy Brief</text>

                            <circle cx="350" cy="418" r="3" fill="#34d399" />
                            <text x="362" y="421" fill="#cbd5e1" fontFamily="sans-serif" fontSize="10.5">Hubungan Media &amp; Pers</text>
                            <text x="362" y="434" fill="#64748b" fontFamily="sans-serif" fontSize="8.5">Kemitraan Jurnalis &amp; Rilis Berita Resmi</text>

                            <circle cx="350" cy="456" r="3" fill="#34d399" />
                            <text x="362" y="459" fill="#cbd5e1" fontFamily="sans-serif" fontSize="10.5">Dokumentasi &amp; Publikasi</text>
                            <text x="362" y="472" fill="#64748b" fontFamily="sans-serif" fontSize="8.5">Peliputan Audio Visual &amp; Media Sosial</text>
                          </g>

                          {/* BRANCH 3: Perencanaan (Right) */}
                          <g filter="url(#shadow)">
                            <rect x="610" y="210" width="240" height="70" rx="10" fill="url(#node-grad)" stroke="#c084fc" strokeWidth="1.5" />
                            <text x="730" y="232" fill="#c084fc" fontFamily="sans-serif" fontSize="9" fontWeight="bold" textAnchor="middle" letterSpacing="1">PERENCANAAN &amp; ADM.</text>
                            <text x="730" y="254" fill="#ffffff" fontFamily="sans-serif" fontSize="13" fontWeight="bold" textAnchor="middle">Ir. Rina Rosilawati</text>
                            <text x="730" y="270" fill="#94a3b8" fontFamily="sans-serif" fontSize="9.5" textAnchor="middle">Kepala Bagian Umum &amp; Kepeg.</text>

                            <rect x="610" y="320" width="240" height="170" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1" />
                            <rect x="620" y="330" width="220" height="22" rx="4" fill="#1e293b" />
                            <text x="730" y="345" fill="#f1f5f9" fontFamily="sans-serif" fontSize="10" fontWeight="bold" textAnchor="middle">SUB-KOORDINATOR SUBSTANSI</text>
                            
                            <circle cx="630" cy="380" r="3" fill="#c084fc" />
                            <text x="642" y="383" fill="#cbd5e1" fontFamily="sans-serif" fontSize="10.5">Perencanaan &amp; Kepegawaian</text>
                            <text x="642" y="396" fill="#64748b" fontFamily="sans-serif" fontSize="8.5">Renstra, Monev &amp; Tata Kelola ASN</text>

                            <circle cx="630" cy="418" r="3" fill="#c084fc" />
                            <text x="642" y="421" fill="#cbd5e1" fontFamily="sans-serif" fontSize="10.5">Layanan Umum &amp; Tata Usaha</text>
                            <text x="642" y="434" fill="#64748b" fontFamily="sans-serif" fontSize="8.5">Persuratan, Kearsipan &amp; Rumah Tangga</text>

                            <circle cx="630" cy="456" r="3" fill="#c084fc" />
                            <text x="642" y="459" fill="#cbd5e1" fontFamily="sans-serif" fontSize="10.5">Administrasi Keuangan Setda</text>
                            <text x="642" y="472" fill="#64748b" fontFamily="sans-serif" fontSize="8.5">Pengelolaan Anggaran &amp; Perbendaharaan</text>
                          </g>
                        </svg>
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* SUB-TAB 2: REGULASI & UNDANG-UNDANG */}
              {profileSubTab === 'regulasi' && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden p-6 space-y-6">
                  
                  <div className="border-b border-gray-100 pb-4">
                    <h3 className="font-serif text-lg font-bold text-gray-900 flex items-center gap-2">
                      <ScrollText className="w-5 h-5 text-brand-medium" />
                      Daftar Regulasi &amp; Undang-Undang Keprotokolan Indonesia
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Kompilasi peraturan hukum nasional dan daerah yang melandasi operasional tata acara resmi keprotokolan daerah Provinsi Banten.
                    </p>
                  </div>

                  {/* Regulasi Accordion List */}
                  <div className="space-y-4">
                    
                    {/* 1. UU No. 9 Tahun 2010 */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs hover:border-brand-medium/30 transition">
                      <div className="bg-slate-50 p-4 flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <span className="text-[9px] font-bold text-brand-medium uppercase bg-brand-light px-2.5 py-0.5 rounded-full border border-blue-200">Undang-Undang Republik Indonesia</span>
                          <h4 className="font-serif font-bold text-sm text-slate-800 mt-1.5">Undang-Undang Nomor 9 Tahun 2010 tentang Keprotokolan</h4>
                          <p className="text-xs text-slate-500 font-mono">Regulasi Utama • Tanggal Rilis: 24 Agustus 2010 • Pengesahan: DPR &amp; Setneg RI</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => alert('Simulasi: Dokumen "Undang-Undang RI Nomor 9 Tahun 2010 tentang Keprotokolan.pdf" berhasil diunduh ke perangkat Anda.')}
                          className="px-3 py-1.5 bg-brand-medium hover:bg-brand-dark text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" /> Unduh PDF
                        </button>
                      </div>
                      <div className="p-4 border-t border-slate-200/60 bg-white grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-2">
                          <p className="font-extrabold text-slate-700">Ringkasan Deskripsi:</p>
                          <p className="text-gray-600 leading-relaxed text-[11px]">
                            Landasan yuridis mutlak yang merombak tata aturan keprotokolan nasional agar sejalan dengan asas kepastian hukum, ketertiban, keserasian, dan timbal balik. Menjadi rujukan utama pembuatan SOP di daerah.
                          </p>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60 space-y-1">
                          <p className="font-bold text-slate-700 text-[11px]">Pasal Krusial:</p>
                          <ul className="list-disc pl-4 text-gray-600 text-[11px] space-y-1">
                            <li><strong>Tata Tempat (Pasal 9-19):</strong> Pengaturan urutan bagi pejabat negara, perwakilan negara asing, dan tokoh masyarakat tertentu.</li>
                            <li><strong>Tata Upacara (Pasal 20-27):</strong> Pedoman penyelenggaraan upacara resmi kenegaraan dan upacara bendera daerah.</li>
                            <li><strong>Tata Penghormatan (Pasal 28-30):</strong> Hak penghormatan berupa tata tempat, jajaran kehormatan, dan pengawalan fisik.</li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* 2. UU No. 24 Tahun 2009 */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs hover:border-brand-medium/30 transition">
                      <div className="bg-slate-50 p-4 flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <span className="text-[9px] font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">Undang-Undang Lambang Negara</span>
                          <h4 className="font-serif font-bold text-sm text-slate-800 mt-1.5">Undang-Undang Nomor 24 Tahun 2009</h4>
                          <p className="text-xs text-slate-500 font-mono">Ketentuan Lambang Negara • Tanggal Rilis: 09 Juli 2009 • Pengesahan: DPR &amp; Setneg RI</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => alert('Simulasi: Dokumen "UU_No_24_Tahun_2009_Bendera_Bahasa_Lambang_Negara.pdf" berhasil diunduh.')}
                          className="px-3 py-1.5 bg-brand-medium hover:bg-brand-dark text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" /> Unduh PDF
                        </button>
                      </div>
                      <div className="p-4 border-t border-slate-200/60 bg-white grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-2">
                          <p className="font-extrabold text-slate-700">Tentang Bendera, Bahasa, Lambang Negara, &amp; Lagu Kebangsaan:</p>
                          <p className="text-gray-600 leading-relaxed text-[11px]">
                            Regulasi yang memayungi jaminan kedaulatan, kehormatan, dan simbol identitas Negara Kesatuan Republik Indonesia dalam forum kenegaraan di tingkat provinsi dan kabupaten.
                          </p>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60 space-y-1">
                          <p className="font-bold text-slate-700 text-[11px]">Pedoman Keprotokolan:</p>
                          <ul className="list-disc pl-4 text-gray-600 text-[11px] space-y-1">
                            <li><strong>Bendera Negara:</strong> Tata cara pemasangan bendera berdampingan dengan bendera provinsi / korporasi secara benar.</li>
                            <li><strong>Lagu Kebangsaan:</strong> Kewajiban menyanyikan Indonesia Raya dan sikap khidmat mutlak dari seluruh hadirin.</li>
                            <li><strong>Lambang Garuda Pancasila:</strong> Penempatan foto Presiden, Wakil Presiden, dan Lambang Negara di ruang utama rapat.</li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* 3. PP No. 56 Tahun 2019 */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs hover:border-brand-medium/30 transition">
                      <div className="bg-slate-50 p-4 flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <span className="text-[9px] font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200">Peraturan Pemerintah RI</span>
                          <h4 className="font-serif font-bold text-sm text-slate-800 mt-1.5">Peraturan Pemerintah Nomor 56 Tahun 2019 tentang Keprotokolan</h4>
                          <p className="text-xs text-slate-500 font-mono">Peraturan Pelaksanaan • Tanggal Rilis: 10 Oktober 2019 • Penerbit: Pemerintah Pusat</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => alert('Simulasi: Dokumen "Peraturan Pemerintah No 56 Tahun 2019 Keprotokolan.pdf" berhasil diunduh.')}
                          className="px-3 py-1.5 bg-brand-medium hover:bg-brand-dark text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" /> Unduh PDF
                        </button>
                      </div>
                      <div className="p-4 border-t border-slate-200/60 bg-white grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-2">
                          <p className="font-extrabold text-slate-700">Pelaksanaan Undang-Undang No. 9/2010:</p>
                          <p className="text-gray-600 leading-relaxed text-[11px]">
                            Merupakan jembatan operasional dari Undang-Undang Keprotokolan yang memuat petunjuk teknis pelaksanaan pelayanan di jajaran kementerian, lembaga, legislatif daerah, dan kepala daerah di seluruh Indonesia.
                          </p>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60 space-y-1">
                          <p className="font-bold text-slate-700 text-[11px]">Fokus Implementasi Daerah:</p>
                          <ul className="list-disc pl-4 text-gray-600 text-[11px] space-y-1">
                            <li><strong>Urutan Presepsi:</strong> Aturan penempatan jajaran Forkopimda Provinsi (Kejati, Kapolda, Pangdam, Ketua DPRD) di panggung kehormatan.</li>
                            <li><strong>Hak Jajaran Kehormatan:</strong> Pemberian jajaran kawal darat (Walpri) kepada penjabat daerah dalam dinas krusial.</li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* 4. Peraturan Kemendagri No. 16 Tahun 2024 */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs hover:border-brand-medium/30 transition">
                      <div className="bg-slate-50 p-4 flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">Peraturan Menteri Dalam Negeri</span>
                          <h4 className="font-serif font-bold text-sm text-slate-800 mt-1.5">Peraturan Kemendagri Nomor 16 Tahun 2024 Tentang Pedoman Keprotokolan di Daerah</h4>
                          <p className="text-xs text-slate-500 font-mono">Edisi Terbaru Daerah • Tanggal Rilis: 25 Maret 2024 • Penerbit: Kemendagri RI</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => alert('Simulasi: Dokumen "Permendagri No 16 Tahun 2024 Pedoman Keprotokolan di Daerah.pdf" berhasil diunduh.')}
                          className="px-3 py-1.5 bg-brand-medium hover:bg-brand-dark text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" /> Unduh PDF
                        </button>
                      </div>
                      <div className="p-4 border-t border-slate-200/60 bg-white grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-2">
                          <p className="font-extrabold text-slate-700">Pedoman Teknis Keprotokolan Pemerintah Daerah:</p>
                          <p className="text-gray-600 leading-relaxed text-[11px]">
                            Regulasi paling modern dari Kementerian Dalam Negeri yang memberikan kejelasan teknis khusus untuk biro administrasi pimpinan dan humas/protokol di lingkup provinsi dan kabupaten/kota se-Indonesia.
                          </p>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60 space-y-1">
                          <p className="font-bold text-slate-700 text-[11px]">Pokok Pengaturan:</p>
                          <ul className="list-disc pl-4 text-gray-600 text-[11px] space-y-1">
                            <li><strong>Upacara Bendera Khusus Daerah:</strong> Standardisasi upacara bendera rutin daerah dan hari besar nasional.</li>
                            <li><strong>Tata Urutan Tempat Penjabat OPD:</strong> Penyelarasan urutan duduk jajaran eselon II (Kepala Dinas / Kepala Biro) di bawah pimpinan utama.</li>
                            <li><strong>Asosiasi Protokoler Daerah:</strong> Pembentukan standar kapasitas dan kompetensi profesi staf protokol daerah.</li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* 5. Kepgub Banten No. 188.44/Kep.215-Adpim/2023 */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs hover:border-brand-medium/30 transition">
                      <div className="bg-slate-50 p-4 flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <span className="text-[9px] font-bold text-[#d4af37] bg-yellow-50 px-2.5 py-0.5 rounded-full border border-yellow-200">Keputusan Gubernur Banten</span>
                          <h4 className="font-serif font-bold text-sm text-slate-800 mt-1.5">Kepgub Banten Nomor 188.44/Kep.215-Adpim/2023 tentang Pedoman Keprotokolan Pemerintah Provinsi Banten</h4>
                          <p className="text-xs text-slate-500 font-mono">Regulasi Lokal Khusus • Tanggal Rilis: 12 September 2023 • Penerbit: Gubernur Banten</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => alert('Simulasi: Dokumen "Kepgub Banten No 188.44-Kep.215-Adpim-2023 tentang Pedoman Keprotokolan Provinsi Banten.pdf" berhasil diunduh.')}
                          className="px-3 py-1.5 bg-brand-medium hover:bg-brand-dark text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" /> Unduh PDF
                        </button>
                      </div>
                      <div className="p-4 border-t border-slate-200/60 bg-white grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-2">
                          <p className="font-extrabold text-slate-700">Pedoman Keprotokolan Pemerintah Provinsi Banten:</p>
                          <p className="text-gray-600 leading-relaxed text-[11px]">
                            Keputusan Gubernur yang melokalisasi aturan nasional sesuai dengan tatanan adat istiadat, struktur kepemimpinan daerah Banten, dan wilayah administratif delapan kabupaten/kota di Banten.
                          </p>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60 space-y-1">
                          <p className="font-bold text-slate-700 text-[11px]">Cakupan Daerah:</p>
                          <ul className="list-disc pl-4 text-gray-600 text-[11px] space-y-1">
                            <li><strong>Koordinat Transit VVIP Banten:</strong> Menetapkan Pendopo Aspirasi, Masjid Agung Banten Lama, Gedung KP3B sebagai lokasi VIP daerah.</li>
                            <li><strong>Urutan Jabatan Lokal:</strong> Menempatkan tokoh adat Banten (seperti sesepuh Baduy atau tokoh ulama) dalam struktur urutan penempatan panggung kenegaraan lokal.</li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* 6. Renstra Setda Provinsi Banten */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs hover:border-brand-medium/30 transition">
                      <div className="bg-slate-50 p-4 flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <span className="text-[9px] font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-300">Rencana Strategis (RENSTRA)</span>
                          <h4 className="font-serif font-bold text-sm text-slate-800 mt-1.5">Rencana Strategis (RENSTRA) Sekretariat Daerah Provinsi Banten 2023-2026</h4>
                          <p className="text-xs text-slate-500 font-mono">Dokumen Perencanaan Daerah • Tanggal Rilis: 15 Januari 2023 • Penerbit: Bappeda Banten</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => alert('Simulasi: Dokumen "RENSTRA-SETDA-PROV-BANTEN-2023-2026.pdf" berhasil diunduh.')}
                          className="px-3 py-1.5 bg-brand-medium hover:bg-brand-dark text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" /> Unduh PDF
                        </button>
                      </div>
                      <div className="p-4 border-t border-slate-200/60 bg-white grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-2">
                          <p className="font-extrabold text-slate-700">Arah Kebijakan Biro Adpim:</p>
                          <p className="text-gray-600 leading-relaxed text-[11px]">
                            Dokumen perencanaan pembangunan jangka menengah bagi Biro Administrasi Pimpinan Setda Provinsi Banten untuk mencapai tata kelola pemerintahan yang berkinerja tinggi, modern, dan bebas KKN.
                          </p>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60 space-y-1">
                          <p className="font-bold text-slate-700 text-[11px]">Tujuan Strategis &amp; Indikator Kinerja:</p>
                          <ul className="list-disc pl-4 text-gray-600 text-[11px] space-y-1">
                            <li><strong>Peningkatan Kualitas Pelayanan:</strong> Mencapai indeks kepuasan pelayanan pimpinan daerah (IKP) sebesar &gt;90%.</li>
                            <li><strong>Efisiensi Sinkronisasi Jadwal:</strong> Menghilangkan benturan jadwal pimpinan harian (target zero error).</li>
                            <li><strong>Aplikasi Manajemen Terpadu:</strong> Digitalisasi 100% surat undangan masuk di Biro Adpim Banten.</li>
                          </ul>
                        </div>
                      </div>
                    </div>

                  </div>

                </div>
              )}

              {/* SUB-TAB 3: SOP & DOKUMEN PUBLIK DAERAH */}
              {profileSubTab === 'sop' && (
                <div className="space-y-6">
                  
                  {/* SOP List & Search from pre-login screen */}
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-6">
                    <div>
                      <h3 className="font-serif text-lg font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
                        <FileCode className="w-5 h-5 text-brand-gold" />
                        Portal SOP &amp; Panduan Keprotokolan Administrasi Pimpinan
                      </h3>
                      <p className="text-xs text-gray-500 mt-1">
                        Sistem panduan teknis operasional, rundown makro kegiatan hari besar daerah Banten, dan petunjuk penyambutan VVIP nasional.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                      
                      {/* Left: Interactive List */}
                      <div className="lg:col-span-5 space-y-3 shrink-0">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono block">Daftar Dokumen SOP &amp; Rundown</span>
                        
                        {/* SOP 1 */}
                        <div className="p-4 bg-slate-50 hover:bg-brand-medium/5 rounded-xl border border-gray-200 hover:border-brand-medium/20 shadow-2xs transition-all cursor-pointer"
                          onClick={() => alert('Detail Panduan SOP 1:\n- Nota dinas konfirmasi kedatangan minimal H-3.\n- Koordinasi penjemputan dengan protokol Bandara.\n- Penyiapan ruang transit VVIP.')}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">1</div>
                            <div>
                              <h4 className="font-bold text-xs text-gray-800">SOP Tata Penerimaan Kunjungan Kerja Menteri / VVIP</h4>
                              <p className="text-[10px] text-gray-500">SOP/ADPIM-001/2025 • Biro Adpim</p>
                            </div>
                          </div>
                        </div>

                        {/* SOP 2 */}
                        <div className="p-4 bg-slate-50 hover:bg-brand-medium/5 rounded-xl border border-gray-200 hover:border-brand-medium/20 shadow-2xs transition-all cursor-pointer"
                          onClick={() => alert('Detail Panduan SOP 2:\n- Input kalender triwulan daerah dari Protokol Kabupaten/Kota.\n- Rekapitulasi berkala oleh tim sinkronisasi Provinsi.\n- Notifikasi peringatan jadwal bentrok.')}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs shrink-0">2</div>
                            <div>
                              <h4 className="font-bold text-xs text-gray-800">SOP Sinkronisasi Jadwal Kepala Daerah Kabupaten/Kota</h4>
                              <p className="text-[10px] text-gray-500">SOP/ADPIM-004/2025 • Biro Adpim</p>
                            </div>
                          </div>
                        </div>

                        {/* SOP 3 */}
                        <div className="p-4 bg-slate-50 hover:bg-brand-medium/5 rounded-xl border border-gray-200 hover:border-brand-medium/20 shadow-2xs transition-all cursor-pointer"
                          onClick={() => alert('Detail Panduan SOP 3:\n- Pendaftaran audiensi lewat portal e-Protokol.\n- Verifikasi materi oleh asisten.\n- Pembatasan rombongan maks 15 orang.')}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-xs shrink-0">3</div>
                            <div>
                              <h4 className="font-bold text-xs text-gray-800">Panduan Teknis Penyelenggaraan Audiensi Pimpinan</h4>
                              <p className="text-[10px] text-gray-500">JUKNIS/ADPIM-002/2026 • Bagian Protokol</p>
                            </div>
                          </div>
                        </div>

                        {/* SOP 4 */}
                        <div className="p-4 bg-slate-50 hover:bg-brand-medium/5 rounded-xl border border-gray-200 hover:border-brand-medium/20 shadow-2xs transition-all cursor-pointer"
                          onClick={() => alert('Detail Panduan Rundown HUT:\n- 07:00 Pembacaan sejarah singkat Banten di Lapangan KP3B.\n- 07:30 Upacara Bendera dipimpin Gubernur.\n- 09:30 Rapat Paripurna Istimewa di DPRD.\n- 19:30 Malam resepsi ramah tamah.')}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs shrink-0">4</div>
                            <div>
                              <h4 className="font-bold text-xs text-gray-800">Rundown Makro Puncak Peringatan Hari Jadi Banten</h4>
                              <p className="text-[10px] text-gray-500">RND/HB-26/2026 • Panitia HUT Banten</p>
                            </div>
                          </div>
                        </div>

                      </div>

                      {/* Right: Interactive Simulator & Training Deck */}
                      <div className="lg:col-span-7 bg-slate-50 p-6 rounded-2xl border border-gray-200 shadow-inner space-y-4">
                        <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                          <h4 className="font-serif font-bold text-sm text-brand-dark flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-brand-gold" />
                            Lembar Verifikasi Kepatuhan Kerja Protokoler (Training Deck)
                          </h4>
                          <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">SIMULATOR PATUH</span>
                        </div>

                        <div className="space-y-3 text-xs text-gray-600">
                          <p className="text-[11px] text-slate-500 leading-relaxed mb-3">
                            Gunakan panel di bawah ini untuk mensimulasikan kepatuhan kerja staf keprotokolan saat bertugas di lapangan menyelenggarakan kegiatan pimpinan:
                          </p>

                          <div className="space-y-2.5 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                            <label className="flex items-start gap-3 p-1.5 hover:bg-slate-50 rounded transition cursor-pointer">
                              <input type="checkbox" defaultChecked className="mt-1 rounded text-brand-medium focus:ring-brand-medium" />
                              <div className="space-y-0.5">
                                <p className="font-extrabold text-slate-800">1. Nota Konfirmasi Kedatangan Tamu VVIP (H-3)</p>
                                <p className="text-[10px] text-slate-400">Pastikan surat resmi / rilis kunker menteri telah divalidasi oleh asisten pimpinan.</p>
                              </div>
                            </label>

                            <label className="flex items-start gap-3 p-1.5 hover:bg-slate-50 rounded transition cursor-pointer">
                              <input type="checkbox" defaultChecked className="mt-1 rounded text-brand-medium focus:ring-brand-medium" />
                              <div className="space-y-0.5">
                                <p className="font-extrabold text-slate-800">2. Koordinasi Lokasi Transit &amp; Walpri Pengawalan</p>
                                <p className="text-[10px] text-slate-400">Pemberitahuan kepada Polres/Polda, persiapan jajaran kawal (Walpri) untuk Gubernur / Menteri.</p>
                              </div>
                            </label>

                            <label className="flex items-start gap-3 p-1.5 hover:bg-slate-50 rounded transition cursor-pointer">
                              <input type="checkbox" className="mt-1 rounded text-brand-medium focus:ring-brand-medium" />
                              <div className="space-y-0.5">
                                <p className="font-extrabold text-slate-800">3. Verifikasi Aturan Tata Urutan Tempat Duduk &amp; Lambang</p>
                                <p className="text-[10px] text-slate-400">Berdasarkan UU No 9/2010 dan UU No 24/2009. Urutan duduk Forkopimda wajib sesuai status kenegaraan.</p>
                              </div>
                            </label>

                            <label className="flex items-start gap-3 p-1.5 hover:bg-slate-50 rounded transition cursor-pointer">
                              <input type="checkbox" className="mt-1 rounded text-brand-medium focus:ring-brand-medium" />
                              <div className="space-y-0.5">
                                <p className="font-extrabold text-slate-800">4. Penyerahan Hasil Keputusan &amp; Bukti Foto PDF (Notulensi)</p>
                                <p className="text-[10px] text-slate-400">Pengunggahan ringkasan notulensi resmi rapat ke dalam Portal ProAktif pasca-rapat.</p>
                              </div>
                            </label>
                          </div>

                          <div className="p-3 bg-brand-gold/10 rounded-xl border border-brand-gold/25 text-brand-dark font-medium text-[11px] flex gap-2">
                            <span>💡</span>
                            <p>
                              <strong>Rekomendasi Mutasi Jabatan:</strong> Seluruh kepatuhan SOP di atas akan dihitung secara sistematis oleh Biro Adpim Provinsi Banten sebagai indikator penilaian performa staf keprotokolan daerah.
                            </p>
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>

                </div>
              )}

            </div>
          )}

          </div>
        </div>
      </main>

      {/* --- PROTOKOLER SYSTEM MODALS --- */}

      {/* 1. Create Agenda Modal Form */}
      {showAddAgendaModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-brand-medium/20 animate-fade-in">
            
            <div className="bg-brand-dark p-5 text-white flex justify-between items-center shrink-0 border-b border-brand-gold/20">
              <div className="flex items-center gap-2">
                <Calendar className="w-6 h-6 text-brand-gold" />
                <h3 className="font-serif font-bold text-base">{editingAgenda ? 'Update Informasi Agenda Kegiatan' : 'Registrasi Form Pembuatan Agenda Baru'}</h3>
              </div>
              <button 
                type="button" 
                onClick={() => {
                  setShowAddAgendaModal(false);
                  setEditingAgenda(null);
                  setFormJudul('');
                  setFormTempat('');
                  setFormTagPejabat([]);
                  setUploadedFiles([]);
                }}
                className="text-gray-300 hover:text-white font-bold p-1 hover:bg-white/10 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAgendaSubmit} className="overflow-y-auto p-6 space-y-4 bg-gray-50/50 flex-1">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Judul Utama Agenda Kegiatan</label>
                  <input
                    type="text"
                    required
                    placeholder="contoh: Rapat Paripurna DPRD Istimewa Provinsi Banten..."
                    value={formJudul}
                    onChange={(e) => setFormJudul(e.target.value)}
                    className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Kategori Acara</label>
                  <select
                    value={formKategori}
                    onChange={(e) => setFormKategori(e.target.value)}
                    className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                  >
                    <option value="Rapat Koordinasi">Rapat Koordinasi</option>
                    <option value="Upacara Resmi">Upacara Resmi</option>
                    <option value="Audiensi Darurat">Audiensi Darurat</option>
                    <option value="Pelantikan">Pelantikan Jabatan</option>
                    <option value="Kunjungan Lapangan">Kunjungan Lapangan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Tingkat Prioritas</label>
                  <select
                    value={formPrioritas}
                    onChange={(e) => setFormPrioritas(e.target.value as any)}
                    className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                  >
                    <option value="Sedang">Sedang (Prioritas Standar)</option>
                    <option value="Tinggi">Tinggi (Mendesak/Emergency)</option>
                    <option value="Rendah">Rendah (Fleksibel)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Tanggal Acara</label>
                  <input
                    type="date"
                    required
                    value={formTanggal}
                    onChange={(e) => setFormTanggal(e.target.value)}
                    className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Jam Mulai (WIB)</label>
                  <input
                    type="time"
                    required
                    value={formJam}
                    onChange={(e) => setFormJam(e.target.value)}
                    className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Tempat/Lokasi Acara</label>
                  <input
                    type="text"
                    required
                    placeholder="contoh: Aula Syariah KP3B, Serang..."
                    value={formTempat}
                    onChange={(e) => setFormTempat(e.target.value)}
                    className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Sandi Koordinat GPS Peta</label>
                  <input
                    type="text"
                    placeholder="contoh: -6.162544, 106.143900"
                    value={formKoordinat}
                    onChange={(e) => setFormKoordinat(e.target.value)}
                    className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Ketentuan Busana (Dresscode)</label>
                  <input
                    type="text"
                    placeholder="contoh: Batik Motif Banten / PSL Lengkap..."
                    value={formDresscode}
                    onChange={(e) => setFormDresscode(e.target.value)}
                    className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Deskripsi &amp; Rundown Teknis</label>
                  <textarea
                    rows={3}
                    placeholder="Tuliskan rincian instruksi dan alur pelaksanaan upacara secara singkat..."
                    value={formDeskripsi}
                    onChange={(e) => setFormDeskripsi(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">PIC / Penanggung Jawab</label>
                  <input
                    type="text"
                    placeholder="contoh: Biro Adpim (Staf Protokol)..."
                    value={formPic}
                    onChange={(e) => setFormPic(e.target.value)}
                    className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">File Undangan Resmi</label>
                  <input
                    type="text"
                    placeholder="contoh: Undangan_Rakor_Banjir.pdf..."
                    value={formUndangan}
                    onChange={(e) => setFormUndangan(e.target.value)}
                    className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                  />
                </div>

                <div className="col-span-1 md:col-span-2">
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Crew Pengawal / Tim Pendamping</label>
                  <input
                    type="text"
                    placeholder="contoh: Walpri POLRI + Tim Kawal Protokol..."
                    value={formCrew}
                    onChange={(e) => setFormCrew(e.target.value)}
                    className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                  />
                </div>
              </div>

              {/* Tag pejabat checklist */}
              <div className="p-4 bg-white rounded-xl border border-gray-200">
                <span className="text-[11px] font-bold text-brand-medium uppercase tracking-wider block mb-2">Tag Pejabat Wajib Hadir</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  {pejabatList.map(p => (
                    <label key={p.id} className="flex items-center gap-2 p-1.5 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formTagPejabat.includes(p.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormTagPejabat([...formTagPejabat, p.id]);
                          } else {
                            setFormTagPejabat(formTagPejabat.filter(id => id !== p.id));
                          }
                        }}
                        className="rounded text-brand-medium focus:ring-brand-medium"
                      />
                      <span>
                        <strong className="text-gray-800">{p.nama.split(',')[0]}</strong>
                        <span className="text-gray-400 text-[10px] block font-medium">{p.jabatan}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Attach File Area */}
              <div className="p-4 bg-white rounded-xl border border-gray-200">
                <span className="text-[11px] font-bold text-brand-medium uppercase tracking-wider block mb-1">Unggah Dokumen Lampiran Resmi</span>
                <p className="text-[10px] text-gray-400 mb-2">Unggah file rundown PDF atau naskah sambutan resmi pimpinan.</p>
                
                <div className="border-2 border-dashed border-gray-300 hover:border-brand-medium rounded-xl p-4 text-center transition cursor-pointer bg-gray-50/50">
                  <input
                    type="file"
                    id="agenda-file-upload"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files) {
                        const newFiles: any[] = [];
                        for (let i = 0; i < e.target.files.length; i++) {
                          const file = e.target.files[i];
                          newFiles.push({
                            name: file.name,
                            type: file.name.toLowerCase().includes('sambutan') ? 'Sambutan' : 'Rundown',
                            size: `${(file.size / 1024 / 1024).toFixed(1)} MB`
                          });
                        }
                        setUploadedFiles([...uploadedFiles, ...newFiles]);
                      }
                    }}
                  />
                  <label htmlFor="agenda-file-upload" className="cursor-pointer block">
                    <FileText className="w-8 h-8 text-gray-400 mx-auto mb-1" />
                    <p className="text-xs font-bold text-gray-700">Pilih atau Seret Berkas Di Sini</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">Mendukung format PDF, DOCX, XLSX hingga 10MB</p>
                  </label>
                </div>

                {uploadedFiles.length > 0 && (
                  <div className="mt-3 space-y-1.5 text-xs">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Daftar File Antrean Unggah</span>
                    {uploadedFiles.map((f, i) => (
                      <div key={i} className="flex justify-between items-center bg-gray-50 p-2 rounded-lg border">
                        <span className="font-semibold text-gray-800 flex items-center gap-1.5">
                          📄 {f.name}
                        </span>
                        <div className="flex items-center gap-2">
                          <select
                            value={f.type}
                            onChange={(e) => {
                              const updated = [...uploadedFiles];
                              updated[i].type = e.target.value as any;
                              setUploadedFiles(updated);
                            }}
                            className="text-[10px] p-0.5 bg-white border rounded"
                          >
                            <option value="Rundown">Rundown</option>
                            <option value="Sambutan">Sambutan</option>
                            <option value="Lampiran">Lampiran</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => setUploadedFiles(uploadedFiles.filter((_, idx) => idx !== i))}
                            className="text-red-500 hover:text-red-700 font-bold"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-2 flex justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddAgendaModal(false);
                    setEditingAgenda(null);
                    setFormJudul('');
                    setFormTempat('');
                    setFormTagPejabat([]);
                    setUploadedFiles([]);
                  }}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold text-xs rounded-xl transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-medium hover:bg-brand-dark text-white font-bold text-xs rounded-xl shadow transition"
                >
                  {editingAgenda ? 'Perbarui & Simpan Agenda' : 'Simpan & Publikasikan Agenda'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* 2. Create Pejabat Modal Form */}
      {showAddPejabatModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] flex flex-col shadow-2xl border border-brand-medium/20 animate-fade-in overflow-hidden">
            <div className="bg-brand-dark p-5 text-white flex justify-between items-center border-b border-brand-gold/20 shrink-0">
              <div className="flex items-center gap-2">
                <Users className="w-5.5 h-5.5 text-brand-gold" />
                <h3 className="font-serif font-bold text-sm">{editingPejabat ? 'Edit Profil Pejabat Roster' : 'Tambah Profil Pejabat Roster'}</h3>
              </div>
              <button 
                type="button" 
                onClick={() => {
                  setShowAddPejabatModal(false);
                  setEditingPejabat(null);
                  setFormPjbNama('');
                  setFormPjbJabatan('');
                  setFormPjbNip('');
                  setFormPjbInisial('');
                  setFormPjbNoHP('+62811');
                }} 
                className="text-gray-300 hover:text-white font-bold"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePejabatSubmit} className="p-6 space-y-4 bg-gray-50/50 overflow-y-auto">
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Nama Lengkap Pejabat (beserta gelar)</label>
                <input
                  type="text"
                  required
                  placeholder="contoh: H. Andra Soni"
                  value={formPjbNama}
                  onChange={(e) => setFormPjbNama(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Jabatan Resmi Pemerintahan</label>
                <input
                  type="text"
                  required
                  placeholder="contoh: Gubernur Banten / Pjs Wali Kota..."
                  value={formPjbJabatan}
                  onChange={(e) => setFormPjbJabatan(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Nomor NIP Pejabat</label>
                <input
                  type="text"
                  required
                  placeholder="NIP: 18 digit angka..."
                  value={formPjbNip}
                  onChange={(e) => setFormPjbNip(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Golongan / Ruang</label>
                  <select
                    value={formPjbGolongan}
                    onChange={(e) => setFormPjbGolongan(e.target.value)}
                    className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                  >
                    <option value="Pembina Utama (IV/e)">Pembina Utama (IV/e)</option>
                    <option value="Pembina Utama Madya (IV/d)">Pembina Utama Madya (IV/d)</option>
                    <option value="Pembina Utama Muda (IV/c)">Pembina Utama Muda (IV/c)</option>
                    <option value="Pembina Tingkat I (IV/b)">Pembina Tingkat I (IV/b)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Inisial Visual Avatar</label>
                  <input
                    type="text"
                    placeholder="contoh: AS"
                    value={formPjbInisial}
                    onChange={(e) => setFormPjbInisial(e.target.value)}
                    className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">No WhatsApp Kontak Utama</label>
                <input
                  type="text"
                  placeholder="+628..."
                  value={formPjbNoHP}
                  onChange={(e) => setFormPjbNoHP(e.target.value)}
                  className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Status Keaktifan / Kepegawaian</label>
                <select
                  value={formPjbStatus}
                  onChange={(e) => setFormPjbStatus(e.target.value as any)}
                  className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-brand-medium font-bold"
                >
                  <option value="aktif">🟢 Aktif Dinas</option>
                  <option value="pensiun">⚪ Purnabakti / Pensiun</option>
                  <option value="mpp">🟡 Masa Persiapan Pensiun (MPP)</option>
                  <option value="nonaktif">🔴 Nonaktif (Mutasi ke Luar Daerah / Lainnya)</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddPejabatModal(false);
                    setEditingPejabat(null);
                    setFormPjbNama('');
                    setFormPjbJabatan('');
                    setFormPjbNip('');
                    setFormPjbInisial('');
                    setFormPjbNoHP('+62811');
                    setFormPjbStatus('aktif');
                  }}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold text-xs rounded-xl transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-medium hover:bg-brand-dark text-white font-bold text-xs rounded-xl shadow transition"
                >
                  {editingPejabat ? 'Perbarui Profil Pejabat' : 'Simpan Profil Pejabat'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Delegation Form Modal */}
      {delegationForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] flex flex-col shadow-2xl border border-brand-medium/20 animate-fade-in overflow-hidden">
            <div className="bg-brand-dark p-4.5 text-white flex justify-between items-center border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-brand-gold" />
                <h3 className="font-serif font-bold text-sm">Form Mandat &amp; Delegasi Pejabat</h3>
              </div>
              <button 
                type="button" 
                onClick={() => setDelegationForm(null)} 
                className="text-gray-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form 
              onSubmit={(e) => {
                e.preventDefault();
                const pjb = pejabatList.find(p => p.id === delegationForm.pejabatId);
                const pjbNama = pjb ? pjb.nama : 'Pimpinan';
                onUpdatePresence(delegationForm.agendaId, delegationForm.pejabatId, 'Diwakilkan', {
                  namaDelegasi: delegationNama,
                  jabatanDelegasi: delegationJabatan,
                  noHPDelegasi: delegationNoHP,
                  digantiNama: pjbNama,
                  alasan: delegationAlasan
                });
                setDelegationForm(null);
              }} 
              className="p-6 space-y-4 bg-gray-50/50 text-xs overflow-y-auto"
            >
              <div className="p-3 bg-brand-medium/5 border border-brand-medium/10 rounded-xl space-y-1">
                <p className="font-bold text-brand-dark text-[10px]">Pimpinan yang Digantikan:</p>
                <p className="text-gray-700 font-extrabold text-[12px]">{pejabatList.find(p => p.id === delegationForm.pejabatId)?.nama || 'Pimpinan'}</p>
                <p className="text-[10px] text-gray-500">{pejabatList.find(p => p.id === delegationForm.pejabatId)?.jabatan || 'Jabatan'}</p>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Nama Pejabat Pengganti (Kabid / Plt)</label>
                <input
                  type="text"
                  required
                  placeholder="contoh: H. Nana Supiana, M.Si."
                  value={delegationNama}
                  onChange={(e) => setDelegationNama(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Jabatan Pengganti</label>
                <input
                  type="text"
                  required
                  placeholder="contoh: Kepala Bidang Aplikasi &amp; Informatika BKD Banten"
                  value={delegationJabatan}
                  onChange={(e) => setDelegationJabatan(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">No WhatsApp Pengganti (untuk koordinasi Ajudan)</label>
                <input
                  type="text"
                  required
                  placeholder="contoh: +628123456789"
                  value={delegationNoHP}
                  onChange={(e) => setDelegationNoHP(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Alasan Delegasi / Berhalangan</label>
                <textarea
                  placeholder="Ketik alasan mengapa didelegasikan..."
                  rows={3}
                  value={delegationAlasan}
                  onChange={(e) => setDelegationAlasan(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDelegationForm(null)}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-medium hover:bg-[#1a5c38] text-white font-bold text-xs rounded-xl shadow transition cursor-pointer"
                >
                  Delegasikan Mandat
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Notulensi Form Modal */}
      {notulensiFormAgendaId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl border border-brand-medium/20 animate-fade-in overflow-hidden">
            <div className="bg-brand-dark p-4.5 text-white flex justify-between items-center border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-brand-gold" />
                <h3 className="font-serif font-bold text-sm">Pelaporan Hasil Kegiatan &amp; Unggah Notulensi</h3>
              </div>
              <button 
                type="button" 
                onClick={() => setNotulensiFormAgendaId(null)} 
                className="text-gray-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form 
              onSubmit={(e) => {
                e.preventDefault();
                const newDocId = `DOC-${Date.now()}`;
                const newAttachedDoc: Document = {
                  id: newDocId,
                  name: notulensiFileName,
                  type: 'Lampiran',
                  size: '1.4 MB',
                  uploadedAt: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
                };

                onSaveNotulensi(
                  notulensiFormAgendaId,
                  {
                    isi: notulensiIsi,
                    fileName: notulensiFileName,
                    fileUrl: '#download_simulation_notulensi_pdf',
                    uploadedAt: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
                    dikoordinasiOleh: notulensiWriter
                  },
                  newAttachedDoc
                );

                setNotulensiFormAgendaId(null);
                setNotulensiIsi('');
                alert('Dokumen PDF Laporan Hasil & Notulensi serta Foto Bukti Kegiatan berhasil ditambahkan ke Arsip Daerah!');
              }} 
              className="p-6 space-y-4 bg-gray-50/50 text-xs overflow-y-auto"
            >
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Dikoordinasikan Oleh / Pencatat Notulen</label>
                <input
                  type="text"
                  required
                  value={notulensiWriter}
                  onChange={(e) => setNotulensiWriter(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Rangkuman Hasil Rapat / Catatan Masalah / Kesepakatan (Notulensi)</label>
                <textarea
                  required
                  rows={5}
                  placeholder="Ketik butir-butir kesepakatan rapat, poin penting, daftar instansi yang hadir, atau keputusan pimpinan..."
                  value={notulensiIsi}
                  onChange={(e) => setNotulensiIsi(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium resize-none leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Unggah Berkas Laporan Resmi (PDF &amp; Foto Bukti Kegiatan)</label>
                <div className="border-2 border-dashed border-gray-200 bg-white p-4.5 rounded-xl text-center hover:border-brand-medium/40 transition-all cursor-pointer relative">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-xl">📄</span>
                    <p className="font-bold text-slate-700">Tarik berkas PDF atau klik untuk mengunggah</p>
                    <p className="text-[10px] text-gray-400">Pastikan memuat rekapitulasi kehadiran dan foto dokumentasi (Maks. 5MB)</p>
                  </div>
                  <input
                    type="text"
                    required
                    value={notulensiFileName}
                    onChange={(e) => setNotulensiFileName(e.target.value)}
                    className="w-full mt-2.5 px-3 py-1 bg-gray-50 border border-gray-200 rounded text-center text-xs font-mono font-bold text-brand-medium"
                    placeholder="Nama file..."
                    title="Ubah Nama File"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setNotulensiFormAgendaId(null)}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-medium hover:bg-brand-dark text-white font-bold text-xs rounded-xl shadow transition cursor-pointer"
                >
                  Selesaikan &amp; Arsipkan Hasil
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Mutasi & Jabatan CRUD Form Modal */}
      {showMutasiModal && mutasiTargetPejabat && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] flex flex-col shadow-2xl border border-brand-medium/20 animate-fade-in overflow-hidden">
            <div className="bg-brand-dark p-4.5 text-white flex justify-between items-center border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-brand-gold" />
                <h3 className="font-serif font-bold text-sm">
                  {editingMutasiIndex !== null ? 'Edit Riwayat Jabatan' : 'Tambah Riwayat Mutasi & Jabatan'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowMutasiModal(false);
                  setMutasiTargetPejabat(null);
                  setEditingMutasiIndex(null);
                }}
                className="text-gray-300 hover:text-white font-bold p-1 hover:bg-white/10 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMutasiSubmit} className="p-6 space-y-4 bg-gray-50/50 text-xs overflow-y-auto">
              
              {/* Info Pejabat */}
              <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl space-y-1">
                <span className="text-[10px] font-bold text-amber-900 uppercase block">Pejabat Yang Dimutasi:</span>
                <p className="font-extrabold text-gray-900 text-sm">{mutasiTargetPejabat.nama}</p>
                <p className="text-xs text-gray-700 font-medium">NIP: {mutasiTargetPejabat.nip}</p>
              </div>

              {/* Tanggal SK / Mutasi */}
              <div>
                <label className="block text-xs font-extrabold text-gray-900 mb-1">Tanggal SK / Pelantikan</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: 15 Juli 2026 atau 15-07-2026"
                  value={formMutasiTanggal}
                  onChange={(e) => setFormMutasiTanggal(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs text-gray-950 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                />
              </div>

              {/* Dari Jabatan */}
              <div>
                <label className="block text-xs font-extrabold text-gray-900 mb-1">Dari Jabatan Sebelumnya</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Kepala Bidang Tata Usaha"
                  value={formMutasiDari}
                  onChange={(e) => setFormMutasiDari(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs text-gray-950 focus:outline-none focus:ring-1 focus:ring-brand-medium"
                />
              </div>

              {/* Ke Jabatan Baru */}
              <div>
                <label className="block text-xs font-extrabold text-gray-900 mb-1">Ke Jabatan Baru (Aktif Sekarang)</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Kepala Dinas Kesehatan Provinsi Banten"
                  value={formMutasiKe}
                  onChange={(e) => setFormMutasiKe(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs text-gray-950 font-bold focus:outline-none focus:ring-1 focus:ring-brand-medium"
                />
              </div>

              {/* Keterangan / SK */}
              <div>
                <label className="block text-xs font-extrabold text-gray-900 mb-1">Keterangan Mutasi / Nomor SK Resmi</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Contoh: Berdasarkan Keputusan Gubernur Nomor 821.2/Kep.123-BKD/2026"
                  value={formMutasiKeterangan}
                  onChange={(e) => setFormMutasiKeterangan(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs text-gray-950 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-medium resize-none leading-relaxed"
                />
              </div>

              {/* Penjelasan Alur */}
              <div className="p-3.5 bg-brand-light/30 border border-brand-medium/20 rounded-xl text-xs text-brand-dark leading-relaxed space-y-2">
                <p className="font-extrabold text-brand-dark">💡 Panduan Sangat Mudah:</p>
                <p className="text-gray-900">
                  Mengisi kolom <strong>Ke Jabatan Baru</strong> akan secara <strong>otomatis mengubah jabatan aktif pejabat ini di sistem utama</strong>, sehingga Anda tidak perlu repot mengubahnya secara manual di tempat lain!
                </p>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowMutasiModal(false);
                    setMutasiTargetPejabat(null);
                    setEditingMutasiIndex(null);
                  }}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-medium hover:bg-brand-dark text-white font-bold text-xs rounded-xl shadow transition cursor-pointer"
                >
                  {editingMutasiIndex !== null ? 'Perbarui Mutasi' : 'Simpan & Terapkan Mutasi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Document Create & Edit CRUD Modal */}
      {showDocModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-brand-medium/20 animate-fade-in overflow-hidden">
            <div className="bg-brand-dark p-4.5 text-white flex justify-between items-center border-b border-white/10">
              <div className="flex items-center gap-2">
                <FileSignature className="w-5 h-5 text-brand-gold" />
                <h3 className="font-serif font-bold text-sm">
                  {editingDoc ? 'Edit Judul & Kategori Dokumen' : 'Unggah Dokumen Baru ke Database'}
                </h3>
              </div>
              <button 
                type="button" 
                onClick={() => setShowDocModal(false)} 
                className="text-gray-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDocSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Nama File / Judul Dokumen</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: SOP Pelayanan Keprotokolan VVIP Banten.pdf"
                  value={formDocName}
                  onChange={(e) => setFormDocName(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-medium focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Kategori Arsip</label>
                <select
                  value={formDocType}
                  onChange={(e) => setFormDocType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-medium focus:bg-white"
                >
                  <option value="Rundown">Rundown</option>
                  <option value="Sambutan">Sambutan</option>
                  <option value="Lampiran">Lampiran</option>
                  <option value="Notulensi">Notulensi</option>
                  <option value="Foto Bukti">Foto Bukti</option>
                  <option value="SOP">SOP</option>
                  <option value="Regulasi">Regulasi</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Ukuran File (Simulasi)</label>
                <input
                  type="text"
                  placeholder="Contoh: 2.4 MB"
                  value={formDocSize}
                  onChange={(e) => setFormDocSize(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-medium focus:bg-white"
                />
              </div>

              <div className="p-3 bg-brand-light/30 border border-brand-medium/20 rounded-xl text-xs text-brand-dark leading-relaxed">
                💾 <strong>Database Sync Active:</strong> Dokumen ini akan tersimpan secara permanen pada tabel <code>dokumen</code> di Database MySQL XAMPP.
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowDocModal(false)}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-medium hover:bg-brand-dark text-white font-bold text-xs rounded-xl shadow transition cursor-pointer"
                >
                  {editingDoc ? 'Perbarui Dokumen' : 'Simpan ke Database'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
