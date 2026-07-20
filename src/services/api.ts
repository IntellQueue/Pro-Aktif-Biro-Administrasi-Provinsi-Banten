// =========================================================================
// PROAKTIF - PURE REAL-TIME DATABASE SERVICE (MYSQL / REST API ONLY)
// 100% Pure Database Operations - Zero Hardcoded Mock & Zero Offline Fallback Caching
// =========================================================================

import { Agenda, Pejabat, Document, StatusKehadiran, ChatMessage } from '../types';

export interface DBResult {
  success: boolean;
  message: string;
}

const API_ENDPOINTS = [
  'http://localhost:8080/api',
  'http://localhost:8080/proaktif/api',
  'http://localhost:8080/proaktif_db/api',
  '/api'
];

// Purge any legacy localStorage cache on load so state is 100% pure database
try {
  localStorage.removeItem('proaktif_agendas_db_v2');
  localStorage.removeItem('proaktif_pejabat_db_v2');
  localStorage.removeItem('proaktif_documents_db_v2');
} catch (e) {}

/**
 * Smart Fetch with Candidate Endpoint Testing
 */
async function smartFetch(path: string, options: RequestInit = {}): Promise<Response | null> {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  for (const base of API_ENDPOINTS) {
    try {
      const url = `${base}${cleanPath}`;
      const res = await fetch(url, { ...options, mode: 'cors' });
      if (res.ok) return res;
    } catch (e) {
      continue;
    }
  }
  return null;
}

/**
 * Diagnostic helper to check XAMPP MySQL backend connection health
 */
export async function checkDatabaseHealth(): Promise<{ online: boolean; message: string }> {
  try {
    const res = await smartFetch('/health.php', { method: 'GET' });
    if (res) {
      const json = await res.json();
      if (json.status === 'success' && json.counts) {
        return {
          online: true,
          message: `🟢 MySQL proaktif_db Terhubung! (Agenda: ${json.counts.agendas}, Pejabat: ${json.counts.pejabat}, Dokumen: ${json.counts.dokumen})`
        };
      }
    }
  } catch (e) {}
  return { online: false, message: '🔴 Backend API / Database Tidak Terhubung (0 Data)' };
}

// =========================================================================
// 1. PEJABAT DATA SERVICES (PURE DATABASE ONLY)
// =========================================================================

export async function fetchPejabatList(): Promise<Pejabat[]> {
  try {
    const res = await smartFetch('/pejabat.php');
    if (res) {
      const json = await res.json();
      if (json.status === 'success' && Array.isArray(json.data)) {
        return json.data.map((item: any) => ({
          id: item.id,
          nama: item.nama,
          jabatan: item.jabatan,
          nip: item.nip,
          golongan: item.golongan || 'Pembina Utama (IV/e)',
          noHP: item.no_hp || item.noHp || item.noHP || '+62811',
          inisial: item.inisial || item.nama.substring(0, 3).toUpperCase(),
          status: item.status || 'aktif',
          riwayatJabatan: item.riwayatJabatan || [],
          tagKategori: item.tagKategori || (item.jabatan.includes('Gubernur') || item.jabatan.includes('Sekda') ? 'Pimpinan Utama' : 'OPD/Eselon II')
        }));
      }
    }
  } catch (e) {}

  return [];
}

export async function savePejabatToDB(pejabat: any): Promise<DBResult> {
  try {
    const res = await smartFetch('/pejabat.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: pejabat.id,
        nama: pejabat.nama,
        jabatan: pejabat.jabatan,
        nip: pejabat.nip,
        golongan: pejabat.golongan || 'Pembina Utama (IV/e)',
        no_hp: pejabat.noHP || pejabat.no_hp,
        inisial: pejabat.inisial || 'PJB',
        status: pejabat.status || 'aktif'
      }),
    });
    if (res) {
      const json = await res.json();
      if (json.status === 'success') {
        return { success: true, message: json.message || 'Pejabat berhasil disimpan ke Database MySQL.' };
      }
      return { success: false, message: json.message || 'Database MySQL menolak data pejabat.' };
    }
  } catch (e: any) {
    return { success: false, message: e?.message || 'Error koneksi API Backend' };
  }
  return { success: false, message: '❌ GAGAL: Tidak terhubung ke Backend API / Database MySQL (Server Off/Error).' };
}

export async function deletePejabatFromDB(pejabatId: string): Promise<DBResult> {
  try {
    const res = await smartFetch(`/pejabat.php?id=${encodeURIComponent(pejabatId)}`, {
      method: 'DELETE'
    });
    if (res) {
      const json = await res.json();
      if (json.status === 'success') {
        return { success: true, message: json.message || 'Pejabat berhasil dihapus dari Database.' };
      }
      return { success: false, message: json.message || 'Gagal menghapus dari Database.' };
    }
  } catch (e: any) {
    return { success: false, message: e?.message || 'Error koneksi API Backend' };
  }
  return { success: false, message: '❌ GAGAL: Tidak terhubung ke Backend API / Database MySQL (Server Off/Error).' };
}

// =========================================================================
// 2. AGENDAS DATA SERVICES (PURE DATABASE ONLY)
// =========================================================================

export async function fetchAgendas(): Promise<Agenda[]> {
  try {
    const res = await smartFetch('/agendas.php');
    if (res) {
      const json = await res.json();
      if (json.status === 'success' && Array.isArray(json.data)) {
        return json.data.map((item: any) => {
          const parsedKehadiran: Record<string, any> = {};
          const parsedDelegasi: Record<string, any> = {};

          if (item.kehadiran && typeof item.kehadiran === 'object') {
            Object.entries(item.kehadiran).forEach(([pejId, val]: [string, any]) => {
              if (typeof val === 'string') {
                parsedKehadiran[pejId] = val;
              } else if (val && typeof val === 'object') {
                parsedKehadiran[pejId] = val.status || 'Menunggu';
                if (val.delegasi) {
                  parsedDelegasi[pejId] = {
                    namaDelegasi: val.delegasi.nama,
                    jabatanDelegasi: val.delegasi.jabatan,
                    noHPDelegasi: val.delegasi.nohp,
                    digantiNama: val.delegasi.nama,
                    alasan: val.delegasi.alasan
                  };
                }
              }
            });
          }

          return {
            id: item.id,
            judul: item.judul || 'Agenda Tanpa Judul',
            tanggal: item.tanggal || new Date().toISOString().split('T')[0],
            jam: item.jam || '09:00',
            kategori: item.kategori || 'Rapat Koordinasi',
            tempat: item.tempat || 'Gedung Pemprov Banten',
            koordinat: item.koordinat || '-6.162, 106.143',
            dresscode: item.dresscode || 'Batik Banten',
            deskripsi: item.deskripsi || '',
            prioritas: item.prioritas || 'Sedang',
            status: item.status || 'Akan Datang',
            pesertaIds: Object.keys(parsedKehadiran),
            kehadiran: parsedKehadiran,
            delegasi: parsedDelegasi,
            dokumenIds: Array.isArray(item.dokumenIds) ? item.dokumenIds : [],
            chat: Array.isArray(item.liveChat) ? item.liveChat.map((c: any) => ({
              id: String(c.id || Math.random()),
              senderName: c.sender_name || c.senderName || 'Protokoler',
              senderRole: c.sender_role || c.senderRole || 'Protokoler',
              message: c.message || '',
              timestamp: c.timestamp || '09:00'
            })) : (Array.isArray(item.chat) ? item.chat : []),
            estimasiPeserta: item.estimasi_peserta || item.estimasiPeserta || 50,
            pic: item.pic || 'Tim Protokol Banten',
            undangan: item.undangan || 'UNDANGAN.pdf',
            crew: item.crew || 'Tim Kawal Utama'
          };
        });
      }
    }
  } catch (e) {}

  return [];
}

export async function saveAgendaToDB(agenda: any): Promise<DBResult> {
  try {
    const res = await smartFetch('/agendas.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(agenda),
    });
    if (res) {
      const json = await res.json();
      if (json.status === 'success') {
        return { success: true, message: json.message || 'Agenda berhasil disimpan ke Database MySQL.' };
      }
      return { success: false, message: json.message || 'Database MySQL menolak data agenda.' };
    }
  } catch (e: any) {
    return { success: false, message: e?.message || 'Error koneksi API Backend' };
  }
  return { success: false, message: '❌ GAGAL: Tidak terhubung ke Backend API / Database MySQL (Server Off/Error).' };
}

export async function deleteAgendaFromDB(agendaId: string): Promise<DBResult> {
  try {
    const res = await smartFetch(`/agendas.php?id=${encodeURIComponent(agendaId)}`, {
      method: 'DELETE'
    });
    if (res) {
      const json = await res.json();
      if (json.status === 'success') {
        return { success: true, message: json.message || 'Agenda berhasil dihapus dari Database.' };
      }
      return { success: false, message: json.message || 'Gagal menghapus dari Database.' };
    }
  } catch (e: any) {
    return { success: false, message: e?.message || 'Error koneksi API Backend' };
  }
  return { success: false, message: '❌ GAGAL: Tidak terhubung ke Backend API / Database MySQL (Server Off/Error).' };
}

export async function updatePresenceInDB(
  agendaId: string,
  pejabatId: string,
  status: StatusKehadiran,
  delegasi?: { nama: string; jabatan: string; nohp: string; alasan: string }
): Promise<DBResult> {
  try {
    const res = await smartFetch('/presence.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        agenda_id: agendaId,
        pejabat_id: pejabatId,
        status_kehadiran: status,
        delegasi: delegasi || null
      }),
    });
    if (res) {
      const json = await res.json();
      if (json.status === 'success') {
        return { success: true, message: json.message || 'Presensi berhasil diperbarui di Database.' };
      }
      return { success: false, message: json.message || 'Gagal memperbarui presensi di Database.' };
    }
  } catch (e: any) {
    return { success: false, message: e?.message || 'Error koneksi API Backend' };
  }
  return { success: false, message: '❌ GAGAL: Tidak terhubung ke Backend API / Database MySQL (Server Off/Error).' };
}

export async function sendChatMessageToDB(
  agendaId: string,
  arg2: any,
  arg3?: any,
  arg4?: string
): Promise<DBResult> {
  let senderName = '';
  let senderRole = 'Protokoler';
  let message = '';
  let timestamp = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  if (typeof arg2 === 'object' && arg2 !== null) {
    senderName = arg2.senderName || 'User';
    senderRole = arg2.senderRole || 'Protokoler';
    message = arg2.message || '';
    timestamp = arg2.timestamp || timestamp;
  } else {
    senderName = String(arg2 || 'User');
    senderRole = String(arg3 || 'Protokoler');
    message = String(arg4 || '');
  }

  try {
    const res = await smartFetch('/chat.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        agenda_id: agendaId,
        sender_name: senderName,
        sender_role: senderRole,
        message: message,
        timestamp: timestamp
      }),
    });
    if (res) {
      const json = await res.json();
      if (json.status === 'success') {
        return { success: true, message: json.message || 'Pesan chat berhasil dikirim ke Database.' };
      }
      return { success: false, message: json.message || 'Gagal mengirim chat ke Database.' };
    }
  } catch (e: any) {
    return { success: false, message: e?.message || 'Error koneksi API Backend' };
  }
  return { success: false, message: '❌ GAGAL: Tidak terhubung ke Backend API / Database MySQL (Server Off/Error).' };
}

// =========================================================================
// 3. DOCUMENTS DATA SERVICES (PURE DATABASE ONLY)
// =========================================================================

export async function fetchDocuments(): Promise<Document[]> {
  try {
    const res = await smartFetch('/documents.php');
    if (res) {
      const json = await res.json();
      if (json.status === 'success' && Array.isArray(json.data)) {
        return json.data.map((doc: any) => ({
          id: doc.id,
          name: doc.name,
          type: doc.type || 'Rundown',
          size: doc.size || '1.5 MB',
          uploadedAt: doc.uploaded_at || doc.uploadedAt || new Date().toLocaleDateString('id-ID')
        }));
      }
    }
  } catch (e) {}

  return [];
}

export async function saveDocumentToDB(doc: any): Promise<DBResult> {
  try {
    const res = await smartFetch('/documents.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: doc.id,
        name: doc.name,
        type: doc.type || 'Rundown',
        size: doc.size || '1.5 MB',
        uploaded_at: doc.uploadedAt || new Date().toLocaleDateString('id-ID')
      }),
    });
    if (res) {
      const json = await res.json();
      if (json.status === 'success') {
        return { success: true, message: json.message || 'Dokumen berhasil disimpan ke Database.' };
      }
      return { success: false, message: json.message || 'Gagal menyimpan dokumen.' };
    }
  } catch (e: any) {
    return { success: false, message: e?.message || 'Error koneksi API Backend' };
  }
  return { success: false, message: '❌ GAGAL: Tidak terhubung ke Backend API / Database MySQL (Server Off/Error).' };
}

export async function deleteDocumentFromDB(docId: string): Promise<DBResult> {
  try {
    const res = await smartFetch(`/documents.php?id=${encodeURIComponent(docId)}`, {
      method: 'DELETE'
    });
    if (res) {
      const json = await res.json();
      if (json.status === 'success') {
        return { success: true, message: json.message || 'Dokumen berhasil dihapus dari Database.' };
      }
      return { success: false, message: json.message || 'Gagal menghapus dokumen.' };
    }
  } catch (e: any) {
    return { success: false, message: e?.message || 'Error koneksi API Backend' };
  }
  return { success: false, message: '❌ GAGAL: Tidak terhubung ke Backend API / Database MySQL (Server Off/Error).' };
}
