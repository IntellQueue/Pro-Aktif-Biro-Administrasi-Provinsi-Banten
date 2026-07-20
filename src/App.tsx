import React, { useState, useEffect } from 'react';
import { Agenda, Pejabat, Document, StatusKehadiran, ChatMessage, DelegasiDetail, NotulensiHasil } from './types';
import { initialPejabat, initialDocuments, getInitialAgendas } from './data';
import LoginScreen from './components/LoginScreen';
import ProtokolerPanel from './components/ProtokolerPanel';
import PimpinanPanel from './components/PimpinanPanel';
import { fetchAgendas, fetchPejabatList, saveAgendaToDB, updatePresenceInDB, savePejabatToDB, sendChatMessageToDB, deleteAgendaFromDB, deletePejabatFromDB, fetchDocuments, saveDocumentToDB, deleteDocumentFromDB, checkDatabaseHealth } from './services/api';

// Web Audio API Procedural Siren Sound Synthesizer
let audioCtx: AudioContext | null = null;
let oscillator: OscillatorNode | null = null;
let gainNode: GainNode | null = null;
let sirenIntervalId: any = null;

// Secure Browser Cookie Helpers
const getCookie = (name: string): string | null => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
  return null;
};

const setCookie = (name: string, value: string, days = 1) => {
  const d = new Date();
  d.setTime(d.getTime() + (days * 24 * 60 * 60 * 1000));
  const expires = `expires=${d.toUTCString()}`;
  document.cookie = `${name}=${encodeURIComponent(value)};${expires};path=/;SameSite=Strict`;
};

const deleteCookie = (name: string) => {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;SameSite=Strict`;
};

function startProceduralSiren() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    if (audioCtx) return; // already active

    audioCtx = new AudioContextClass();
    oscillator = audioCtx.createOscillator();
    gainNode = audioCtx.createGain();

    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(380, audioCtx.currentTime);

    // Dynamic pitch oscillation (wah-wah sweep)
    let upDir = true;
    sirenIntervalId = setInterval(() => {
      if (!audioCtx || !oscillator) return;
      const targetFrequency = upDir ? 780 : 380;
      oscillator.frequency.exponentialRampToValueAtTime(targetFrequency, audioCtx.currentTime + 0.4);
      upDir = !upDir;
    }, 450);

    // Polite, non-deafening volume coefficient
    gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.start();
  } catch (err) {
    console.warn("Siren synthesizer blocked by browser auto-play policy or not supported:", err);
  }
}

function stopProceduralSiren() {
  if (sirenIntervalId) {
    clearInterval(sirenIntervalId);
    sirenIntervalId = null;
  }
  if (oscillator) {
    try {
      oscillator.stop();
    } catch (e) {}
    oscillator = null;
  }
  if (gainNode) {
    gainNode = null;
  }
  if (audioCtx) {
    try {
      audioCtx.close();
    } catch (e) {}
    audioCtx = null;
  }
}

export default function App() {
  // Authentication & Role State
  const [role, setRole] = useState<'guest' | 'Protokoler' | 'Pimpinan'>('guest');
  const [currentUser, setCurrentUser] = useState('');

  // Primary Synchronized Database States (100% Real Database driven, no client dummy)
  const [agendas, setAgendas] = useState<Agenda[]>([]);
  const [pejabatList, setPejabatList] = useState<Pejabat[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);

  // Sound & Mute States
  const [sirenMuted, setSirenMuted] = useState(false);

  // Database Diagnostic & Realtime Toast Feedback
  const [dbHealth, setDbHealth] = useState<{ online: boolean; message: string }>({ online: false, message: 'Mengecek database...' });
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  const showToast = (type: 'success' | 'error' | 'info', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  };

  // 10-Minute Inactivity Session Timeout Guard
  const [sessionExpiredMsg, setSessionExpiredMsg] = useState<string | null>(null);

  useEffect(() => {
    if (role === 'guest') return;

    let timeoutId: any = null;
    const IDLE_TIMEOUT_MS = 10 * 60 * 1000; // 10 minutes

    const resetIdleTimer = () => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        // Automatic Idle Session Timeout
        deleteCookie('user_role');
        deleteCookie('user_name');
        setRole('guest');
        setCurrentUser('');
        setSessionExpiredMsg('Sesi Anda telah berakhir secara otomatis karena tidak ada aktivitas selama 10 menit. Silakan login kembali.');
      }, IDLE_TIMEOUT_MS);
    };

    const userActivityEvents = ['mousemove', 'keydown', 'mousedown', 'scroll', 'touchstart'];
    userActivityEvents.forEach(evt => window.addEventListener(evt, resetIdleTimer));

    resetIdleTimer();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      userActivityEvents.forEach(evt => window.removeEventListener(evt, resetIdleTimer));
    };
  }, [role]);

  // Load session from secure browser cookies & sync data from XAMPP Database
  useEffect(() => {
    const savedRole = getCookie('user_role');
    const savedName = getCookie('user_name');
    if (savedRole === 'Protokoler' || savedRole === 'Pimpinan') {
      setRole(savedRole as 'Protokoler' | 'Pimpinan');
      setCurrentUser(savedName ? decodeURIComponent(savedName) : '');
    }

    // Diagnostics: Check XAMPP MySQL backend health
    checkDatabaseHealth().then(res => {
      setDbHealth(res);
    });

    // Async sync with XAMPP MySQL backend if active
    fetchAgendas().then(remoteAgendas => {
      if (remoteAgendas && Array.isArray(remoteAgendas)) {
        setAgendas(remoteAgendas as any);
      }
    });

    fetchPejabatList().then(remotePejabat => {
      if (remotePejabat && Array.isArray(remotePejabat)) {
        setPejabatList(remotePejabat as any);
      }
    });

    fetchDocuments().then(remoteDocs => {
      if (remoteDocs && Array.isArray(remoteDocs)) {
        setDocuments(remoteDocs as any);
      }
    });
  }, []);

  // 1. DIGITAL CLOCK & BACKGROUND TIMER
  // Automated background scheduler checks agenda start times and auto-commences events
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const currentHrs = now.getHours();
      const currentMins = now.getMinutes();
      const currentHHMM = `${String(currentHrs).padStart(2, '0')}:${String(currentMins).padStart(2, '0')}`;

      setAgendas(prevAgendas => {
        let isUpdated = false;
        const newAgendas = prevAgendas.map(evt => {
          if (evt.status === 'Akan Datang') {
            const [evtHrs, evtMins] = evt.jam.split(':').map(Number);
            
            // Check if current time has crossed/reached agenda start time today
            if (currentHrs > evtHrs || (currentHrs === evtHrs && currentMins >= evtMins)) {
              isUpdated = true;
              
              // Push automated system message into agenda chat logs
              const systemMsg: ChatMessage = {
                id: `sys-start-${Date.now()}-${Math.random()}`,
                senderName: 'Sistem Protokol',
                senderRole: 'Sistem',
                message: `⚠️ [Pemberitahuan Otomatis] Waktu telah memasuki pukul ${evt.jam}. Status agenda "${evt.judul}" otomatis dialihkan menjadi BERLANGSUNG sesuai jadwal.`,
                timestamp: currentHHMM
              };

              return {
                ...evt,
                status: 'Berlangsung',
                chat: [...evt.chat, systemMsg]
              };
            }
          }
          return evt;
        });

        return isUpdated ? newAgendas : prevAgendas;
      });
    }, 4000); // Check every 4 seconds

    return () => clearInterval(timer);
  }, []);

  // Helper to calculate minutes remaining
  const getMinutesUntil = (jam: string): number => {
    const now = new Date();
    const [h, m] = jam.split(':').map(Number);
    const target = new Date();
    target.setHours(h, m, 0, 0);
    return Math.round((target.getTime() - now.getTime()) / 60000);
  };

  // Evaluate if there is an active emergency: starting soon (< 30 minutes) and still "Menunggu"
  // DISABLED: User requested to turn off the emergency/siren system because it was annoying and triggering incorrectly for future simulated dates
  const isEmergencyActive = false;

  // 2. PROCEDURAL SIREN AUDIO COORDINATOR
  // Triggers procedural siren when in Protokoler panel, emergency is active, and is not muted
  useEffect(() => {
    if (role === 'Protokoler' && isEmergencyActive && !sirenMuted) {
      startProceduralSiren();
    } else {
      stopProceduralSiren();
    }

    return () => {
      stopProceduralSiren();
    };
  }, [role, isEmergencyActive, sirenMuted]);

  // 3. MUTATOR FUNCTIONS (State synchronization handlers)
  const handleLoginSuccess = (selectedRole: 'Protokoler' | 'Pimpinan', username: string) => {
    setRole(selectedRole);
    setCurrentUser(username);
    setSessionExpiredMsg(null);
    setCookie('user_role', selectedRole, 1);
    setCookie('user_name', username, 1);
  };

  const handleLogout = () => {
    setRole('guest');
    setCurrentUser('');
    deleteCookie('user_role');
    deleteCookie('user_name');
    stopProceduralSiren();
  };

  // 1-Click Presence Status Update (Synchronizes instantly across views with optional delegation)
  const handleUpdatePresence = (
    agendaId: string,
    pejabatId: string,
    status: StatusKehadiran,
    delegasi?: DelegasiDetail
  ) => {
    // Sync to XAMPP MySQL Backend
    updatePresenceInDB(
      agendaId,
      pejabatId,
      status,
      delegasi ? {
        nama: delegasi.namaDelegasi,
        jabatan: delegasi.jabatanDelegasi,
        nohp: delegasi.noHPDelegasi || (delegasi as any).noHpDelegasi || '',
        alasan: delegasi.alasan || (delegasi as any).alasanDelegasi || ''
      } : undefined
    );

    setAgendas(prev => {
      return prev.map(evt => {
        if (evt.id === agendaId) {
          const now = new Date();
          const timestampStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
          
          const pjb = pejabatList.find(p => p.id === pejabatId);
          const pjbName = pjb ? pjb.nama.split(',')[0] : 'Pimpinan';

          let delegationMessage = '';
          if (status === 'Diwakilkan' && delegasi) {
            delegationMessage = ` (Delegasi: ${delegasi.namaDelegasi} - ${delegasi.jabatanDelegasi})`;
          }

          // Generate automated chat log info about presence updates
          const systemMsg: ChatMessage = {
            id: `sys-presence-${Date.now()}-${Math.random()}`,
            senderName: 'Sistem Protokol',
            senderRole: 'Sistem',
            message: `📢 Status Kehadiran ${pjbName} diubah menjadi: [${status.toUpperCase()}]${delegationMessage}`,
            timestamp: timestampStr
          };

          const updatedDelegasi = { ...evt.delegasi };
          if (status === 'Diwakilkan' && delegasi) {
            updatedDelegasi[pejabatId] = delegasi;
          } else {
            delete updatedDelegasi[pejabatId];
          }

          return {
            ...evt,
            kehadiran: {
              ...evt.kehadiran,
              [pejabatId]: status
            },
            delegasi: updatedDelegasi,
            chat: [...evt.chat, systemMsg]
          };
        }
        return evt;
      });
    });
  };

  // Save Minutes & Evidence Document
  const handleSaveNotulensi = (agendaId: string, notulensi: NotulensiHasil, attachedDoc?: Document) => {
    if (attachedDoc) {
      setDocuments(prev => [attachedDoc, ...prev]);
    }

    setAgendas(prev => {
      return prev.map(evt => {
        if (evt.id === agendaId) {
          const now = new Date();
          const timestampStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

          const systemMsg: ChatMessage = {
            id: `sys-notulen-${Date.now()}-${Math.random()}`,
            senderName: 'Sistem Protokol',
            senderRole: 'Sistem',
            message: `✅ Hasil agenda & Notulensi berhasil dilaporkan oleh ${notulensi.dikoordinasiOleh}. Status agenda diubah menjadi SELESAI.`,
            timestamp: timestampStr
          };

          const updatedDocs = attachedDoc ? [...evt.dokumenIds, attachedDoc.id] : evt.dokumenIds;

          return {
            ...evt,
            status: 'Selesai' as const,
            notulensi,
            dokumenIds: updatedDocs,
            chat: [...evt.chat, systemMsg]
          };
        }
        return evt;
      });
    });
  };

  // Live Group Chat Messaging Synchronizer
  const handleSendMessage = (
    agendaId: string,
    messageText: string,
    senderName: string,
    senderRole: 'Protokoler' | 'Pimpinan' | 'Ajudan' | 'Sistem'
  ) => {
    // Sync to XAMPP MySQL Backend
    sendChatMessageToDB(agendaId, senderName, senderRole, messageText);

    setAgendas(prev => {
      return prev.map(evt => {
        if (evt.id === agendaId) {
          const now = new Date();
          const timestampStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

          const newMsg: ChatMessage = {
            id: `msg-${Date.now()}-${Math.random()}`,
            senderName,
            senderRole,
            message: messageText,
            timestamp: timestampStr
          };

          return {
            ...evt,
            chat: [...evt.chat, newMsg]
          };
        }
        return evt;
      });
    });
  };

  const handleAddAgenda = async (newAgenda: Agenda) => {
    const res = await saveAgendaToDB(newAgenda);
    if (res.success) {
      setAgendas(prev => [newAgenda, ...prev]);
      showToast('success', res.message);
    } else {
      showToast('error', `GAGAL SIMPAN KE DATABASE: ${res.message}`);
    }
  };

  const handleUpdateAgenda = async (updatedAgenda: Agenda) => {
    const res = await saveAgendaToDB(updatedAgenda);
    if (res.success) {
      setAgendas(prev => prev.map(evt => evt.id === updatedAgenda.id ? { ...evt, ...updatedAgenda } : evt));
      showToast('success', res.message);
    } else {
      showToast('error', `GAGAL UPDATE KE DATABASE: ${res.message}`);
    }
  };

  const handleDeleteAgenda = async (agendaId: string) => {
    const res = await deleteAgendaFromDB(agendaId);
    if (res.success) {
      setAgendas(prev => prev.filter(evt => evt.id !== agendaId));
      showToast('info', res.message);
    } else {
      showToast('error', `GAGAL HAPUS DARI DATABASE: ${res.message}`);
    }
  };

  const handleAddPejabat = async (newPejabat: Pejabat) => {
    const res = await savePejabatToDB(newPejabat);
    if (res.success) {
      setPejabatList(prev => [...prev, newPejabat]);
      showToast('success', res.message);
    } else {
      showToast('error', `GAGAL SIMPAN KE DATABASE: ${res.message}`);
    }
  };

  const handleUpdatePejabat = async (updatedPejabat: Pejabat) => {
    const res = await savePejabatToDB(updatedPejabat);
    if (res.success) {
      setPejabatList(prev => prev.map(p => p.id === updatedPejabat.id ? { ...p, ...updatedPejabat } : p));
      showToast('success', res.message);
    } else {
      showToast('error', `GAGAL UPDATE KE DATABASE: ${res.message}`);
    }
  };

  const handleDeletePejabat = async (pejabatId: string) => {
    const res = await deletePejabatFromDB(pejabatId);
    if (res.success) {
      setPejabatList(prev => prev.filter(p => p.id !== pejabatId));
      setAgendas(prev => prev.map(evt => {
        const nextKehadiran = { ...evt.kehadiran };
        delete nextKehadiran[pejabatId];
        return {
          ...evt,
          pesertaIds: evt.pesertaIds.filter(id => id !== pejabatId),
          kehadiran: nextKehadiran
        };
      }));
      showToast('info', res.message);
    } else {
      showToast('error', `GAGAL HAPUS DARI DATABASE: ${res.message}`);
    }
  };

  const handleAddDocument = async (doc: Document) => {
    const res = await saveDocumentToDB(doc);
    if (res.success) {
      setDocuments(prev => {
        const existingIdx = prev.findIndex(d => d.id === doc.id);
        if (existingIdx >= 0) {
          return prev.map(d => d.id === doc.id ? doc : d);
        }
        return [doc, ...prev];
      });
      showToast('success', res.message);
    } else {
      showToast('error', `GAGAL SIMPAN KE DATABASE: ${res.message}`);
    }
  };

  const handleDeleteDocument = async (docId: string) => {
    const res = await deleteDocumentFromDB(docId);
    if (res.success) {
      setDocuments(prev => prev.filter(doc => doc.id !== docId));
      setAgendas(prev => prev.map(evt => ({
        ...evt,
        dokumenIds: evt.dokumenIds.filter(id => id !== docId)
      })));
      showToast('info', res.message);
    } else {
      showToast('error', `GAGAL HAPUS DARI DATABASE: ${res.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-slate-50 to-blue-50/50 font-sans selection:bg-brand-medium selection:text-white">
      {/* Real-Time Database Action Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-slide-in-right max-w-md">
          <div className={`px-5 py-3.5 rounded-2xl shadow-2xl border text-sm font-semibold flex items-center gap-3 backdrop-blur-md ${
            toast.type === 'success' 
              ? 'bg-emerald-600 text-white border-emerald-400' 
              : toast.type === 'error'
              ? 'bg-rose-600 text-white border-rose-400'
              : 'bg-slate-800 text-white border-slate-700'
          }`}>
            <span>{toast.message}</span>
          </div>
        </div>
      )}
      {role === 'guest' && (
        <>
          {sessionExpiredMsg && (
            <div className="fixed top-4 left-6 z-50 max-w-lg w-full px-4 animate-slide-in-left">
              <div className="bg-amber-500 text-white px-4 py-3 rounded-xl shadow-xl flex items-center justify-between gap-3 text-sm font-medium">
                <span>⚠️ {sessionExpiredMsg}</span>
                <button onClick={() => setSessionExpiredMsg(null)} className="font-bold text-white hover:text-amber-200">✕</button>
              </div>
            </div>
          )}
          <LoginScreen onLoginSuccess={handleLoginSuccess} />
        </>
      )}

      {role === 'Protokoler' && (
        <ProtokolerPanel
          agendas={agendas}
          pejabatList={pejabatList}
          documents={documents}
          onAddAgenda={handleAddAgenda}
          onUpdateAgenda={handleUpdateAgenda}
          onDeleteAgenda={handleDeleteAgenda}
          onAddPejabat={handleAddPejabat}
          onUpdatePejabat={handleUpdatePejabat}
          onDeletePejabat={handleDeletePejabat}
          onAddDocument={handleAddDocument}
          onDeleteDocument={handleDeleteDocument}
          onUpdatePresence={handleUpdatePresence}
          onSaveNotulensi={handleSaveNotulensi}
          onSendMessage={handleSendMessage}
          onLogout={handleLogout}
          sirenMuted={sirenMuted}
          onToggleMuteSiren={() => setSirenMuted(!sirenMuted)}
          emergencyActive={isEmergencyActive}
        />
      )}

      {role === 'Pimpinan' && (
        <PimpinanPanel
          agendas={agendas}
          pejabatList={pejabatList}
          documents={documents}
          onUpdatePresence={handleUpdatePresence}
          onSaveNotulensi={handleSaveNotulensi}
          onSendMessage={handleSendMessage}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}
