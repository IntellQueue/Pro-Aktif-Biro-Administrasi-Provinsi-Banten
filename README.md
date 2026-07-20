# 🏛️ PROAKTIF — Platform Pelayanan Keprotokolan & Pemantauan Agenda Pimpinan Daerah

**ProAktif** adalah platform manajemen keprotokolan terpadu yang dirancang khusus untuk memfasilitasi koordinasi agenda pimpinan daerah (Gubernur, Wakil Gubernur, Sekretaris Daerah) secara *real-time*, presisi, dan responsif baik di desktop maupun perangkat mobile.

> **Arsitektur**: React (Vite + TypeScript) + PHP REST API + MySQL (XAMPP)  
> **Status**: Production-Ready — 100% Data dari Database MySQL

---

## 🌟 Fitur Utama Sistem

| Fitur | Deskripsi |
| :--- | :--- |
| **Dashboard Protokoler** | Orbital Hub untuk staf protokoler mengelola agenda, presensi VIP, SOP, dan notulensi |
| **Executive View Pimpinan** | Antarmuka mobile untuk Gubernur/Wagub/Sekda mengkonfirmasi kehadiran, baca rundown, chat ajudan |
| **Smart Filter Agenda** | Saring agenda berdasarkan ID Pejabat dan jabatan secara dinamis |
| **CRUD Dokumen & SOP** | Manajemen berkas hukum, rundown, dan naskah sambutan terintegrasi MySQL |
| **Chat Koordinasi** | Pesan koordinasi real-time per agenda |
| **Laporan PDF** | Ekspor laporan agenda berformat Kop Surat Resmi Pemprov Banten |
| **Otentikasi Pure Database** | Login 100% diverifikasi dari tabel `users` MySQL — tidak ada hardcoded password |

---

## 🔑 Akun Login Default (Sudah Seeded di Database)

> Tiga akun berikut sudah **otomatis tersedia** setelah Anda mengimpor `database.sql`. Tidak perlu konfigurasi tambahan.

| No | Peran | Username | Password | Keterangan |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Staf Protokoler** | `protokol` | `admin123` | Akses Dashboard Protokol & Orbital Hub |
| 2 | **Pimpinan (Gubernur)** | `pimpinan` | `pimpinan123` | Akses Executive View Pimpinan |
| 3 | **Pimpinan via NIP** | `PJB-01` | `197001012000031001` | Akses langsung via ID & NIP Pejabat Roster |

---

## 🛠️ PANDUAN SETUP LENGKAP — Instalasi Lokal dengan XAMPP

Ikuti setiap langkah dengan urutan yang tepat untuk memastikan sistem berjalan sempurna.

---

### 📌 LANGKAH 1 — Persiapan Software yang Dibutuhkan

Pastikan Anda telah menginstall:

| Software | Versi Minimum | Link Download |
| :--- | :--- | :--- |
| **Node.js** | v18.x atau terbaru | https://nodejs.org/ |
| **XAMPP** | v8.x (PHP 8.0+) | https://www.apachefriends.org/ |
| **Git** | v2.x | https://git-scm.com/ |
| **Browser** | Chrome / Edge / Firefox | — |

---

### 📌 LANGKAH 2 — Clone Repositori & Install Dependencies Frontend

Buka **Terminal / Command Prompt**, lalu jalankan:

```bash
# 1. Clone repositori ke direktori lokal Anda
git clone https://github.com/username/proaktif.git

# 2. Masuk ke folder proyek
cd proaktif

# 3. Install seluruh dependensi Node.js (React, Vite, TypeScript, dsb.)
npm install
```

Setelah selesai, struktur folder yang penting adalah:
```
proaktif/
├── api/              ← Backend PHP REST API (akan disalin ke XAMPP)
│   ├── config.php    ← Konfigurasi koneksi database PDO
│   ├── login.php     ← Endpoint otentikasi login MySQL
│   ├── agendas.php   ← CRUD Agenda
│   ├── pejabat.php   ← CRUD Pejabat
│   ├── documents.php ← CRUD Dokumen
│   └── schema.sql    ← SQL schema + seed data untuk folder api
├── database.sql      ← ⭐ Berkas SQL UTAMA untuk diimport ke phpMyAdmin
├── src/              ← Kode sumber React / TypeScript
└── vite.config.ts    ← Konfigurasi proxy frontend → backend
```

---

### 📌 LANGKAH 3 — Menjalankan & Mengkonfigurasi XAMPP

#### 3.1 — Jalankan XAMPP Control Panel

1. Buka **XAMPP Control Panel** (jalankan sebagai Administrator jika perlu).
2. Klik tombol **Start** pada modul **Apache** hingga statusnya hijau.
3. Klik tombol **Start** pada modul **MySQL** hingga statusnya hijau.

> ⚠️ **Perhatikan Port Apache**: Catat port yang digunakan Apache Anda.
> - Jika Apache berjalan di port **`8080`** → vite.config.ts sudah dikonfigurasi benar.
> - Jika Apache berjalan di port **`80`** → lihat **Langkah 5** untuk menyesuaikan.

---

### 📌 LANGKAH 4 — Membuat Database & Mengimpor Skema MySQL

#### 4.1 — Buka phpMyAdmin

Buka browser dan akses:
- **Port 8080**: `http://localhost:8080/phpmyadmin/`
- **Port 80**: `http://localhost/phpmyadmin/`

Login dengan kredensial default XAMPP:
- **Username**: `root`
- **Password**: *(biarkan kosong)*

#### 4.2 — Buat Database Baru

1. Klik menu **"Databases"** di bagian atas phpMyAdmin.
2. Pada kolom **"Create database"**, ketik: `proaktif_db`
3. Pilih collation: `utf8mb4_unicode_ci`
4. Klik tombol **"Create"**.

> ✅ Database `proaktif_db` berhasil dibuat.

#### 4.3 — Import Skema & Data Awal (Seed)

1. Klik nama database **`proaktif_db`** di panel kiri.
2. Klik tab **"Import"** pada menu atas.
3. Klik tombol **"Choose File"** / **"Pilih File"**.
4. Arahkan ke folder proyek, pilih berkas: **`database.sql`** (di root folder proyek).
5. Pastikan format diatur ke **SQL**.
6. Klik tombol **"Go"** / **"Kirim"**.

> ✅ Setelah berhasil, tabel-tabel berikut akan muncul di panel kiri:
> - `users` — *berisi 3 akun login default*
> - `pejabat` — *berisi 3 data pejabat Gubernur, Wagub, Sekda*
> - `agendas`
> - `agenda_kehadiran`
> - `dokumen`
> - `chat_messages`

#### 4.4 — Verifikasi Data Seed (Opsional)

Untuk memastikan 3 akun login telah tersedia, klik tabel `users` → tab **Browse**. Anda akan melihat:

| id | username | password | role | nama_lengkap |
| :-: | :--- | :--- | :--- | :--- |
| 1 | protokol | admin123 | Protokoler | Staf Admin Keprotokolan Utama |
| 2 | pimpinan | pimpinan123 | Pimpinan | Gubernur Banten |
| 3 | PJB-01 | 197001012000031001 | Pimpinan | Gubernur Banten (via NIP) |

---

### 📌 LANGKAH 5 — Menyalin Folder Backend API ke XAMPP

Backend PHP (`api/`) harus disalin ke dalam folder `htdocs` milik XAMPP agar dapat diakses oleh server Apache.

#### 5.1 — Salin Folder `api/`

**Cara Manual:**
1. Buka Windows Explorer.
2. Salin folder **`api/`** dari root proyek ini.
3. Tempel ke dalam folder `htdocs` XAMPP Anda:
   - **Lokasi umum D drive**: `D:\xampp\htdocs\api\`
   - **Lokasi umum C drive**: `C:\xampp\htdocs\api\`

**Cara via PowerShell / Command Prompt (lebih cepat):**
```powershell
# Sesuaikan path XAMPP dengan lokasi instalasi Anda
# Jika XAMPP di D drive:
Copy-Item -Path ".\api\*" -Destination "D:\xampp\htdocs\api\" -Force -Recurse

# Jika XAMPP di C drive:
Copy-Item -Path ".\api\*" -Destination "C:\xampp\htdocs\api\" -Force -Recurse
```

#### 5.2 — Verifikasi File API

Buka `http://localhost:8080/api/health.php` di browser Anda. Jika berhasil, Anda akan melihat respons JSON seperti:

```json
{
  "status": "ok",
  "database": "connected",
  "tables": ["users", "pejabat", "agendas", "dokumen", "chat_messages"]
}
```

> ❌ Jika muncul error "database: disconnected", periksa **Langkah 6**.

---

### 📌 LANGKAH 6 — Konfigurasi Koneksi Database (`api/config.php`)

Buka file **`D:\xampp\htdocs\api\config.php`** dan sesuaikan nilai variabel berikut:

```php
// Sesuaikan jika konfigurasi MySQL XAMPP Anda berbeda
$host = 'localhost';       // Host MySQL (biasanya localhost atau 127.0.0.1)
$db   = 'proaktif_db';    // Nama database yang sudah Anda buat
$user = 'root';            // Username MySQL (default XAMPP: root)
$pass = '';                // Password MySQL (default XAMPP: kosong)
```

> **Catatan**: Jika Anda mengatur password untuk user `root` MySQL, isi nilai `$pass` sesuai password Anda.

---

### 📌 LANGKAH 7 — Menyesuaikan Port di `vite.config.ts`

File `vite.config.ts` mengatur ke mana request API `/api/*` diteruskan dari frontend React.

**Cek port Apache XAMPP Anda** (lihat di XAMPP Control Panel):

```typescript
// vite.config.ts — sesuaikan 'target' dengan port Apache XAMPP Anda

server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8080',  // ← Ganti 8080 jika port Anda berbeda
      changeOrigin: true,               //   Contoh port 80: 'http://localhost'
    },
  },
},
```

| Port Apache XAMPP | Nilai `target` yang benar |
| :--- | :--- |
| `8080` (default panduan ini) | `http://localhost:8080` |
| `80` (port standar HTTP) | `http://localhost` |
| Port lainnya, misal `8088` | `http://localhost:8088` |

---

### 📌 LANGKAH 8 — Menjalankan Aplikasi & Pengujian Login

#### 8.1 — Jalankan Server Frontend

Kembali ke terminal di folder proyek dan jalankan:

```bash
npm run dev
```

Tunggu hingga muncul output seperti:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

#### 8.2 — Buka Aplikasi di Browser

Buka: `http://localhost:5173/`

#### 8.3 — Pengujian Login (3 Akun Database)

**Test Akun 1 — Staf Protokoler:**
1. Klik pilihan **"Pintu Staf Protokol"**.
2. Isi: **Username** = `protokol` | **Password** = `admin123`
3. Klik **MASUK SEKARANG**.
4. ✅ Berhasil → Masuk ke Dashboard Utama Protokoler.

**Test Akun 2 — Pimpinan (Gubernur):**
1. Klik pilihan **"Pintu Pimpinan Daerah"**.
2. Isi: **Username** = `pimpinan` | **Password** = `pimpinan123`
3. Klik **MASUK SEKARANG**.
4. ✅ Berhasil → Masuk ke Executive View Pimpinan.

**Test Akun 3 — Pimpinan via NIP:**
1. Klik pilihan **"Pintu Pimpinan Daerah"**.
2. Isi: **Username** = `PJB-01` | **Password** = `197001012000031001`
3. Klik **MASUK SEKARANG**.
4. ✅ Berhasil → Masuk ke Executive View Pimpinan (otentikasi via NIP Pejabat).

---

### 📌 LANGKAH 9 — Pengujian Sinkronisasi Database Real-Time (CRUD)

1. Login sebagai Protokoler (`protokol` / `admin123`).
2. Klik **"+ Buat Agenda Baru"** → Isi judul rapat → Klik **"Simpan & Publikasikan"**.
3. Buka phpMyAdmin → Database `proaktif_db` → Tabel `agendas`.
4. ✅ **Verifikasi**: Data agenda yang baru dibuat langsung tersimpan di MySQL.

---

## 🚨 Troubleshooting Umum

| Masalah | Penyebab | Solusi |
| :--- | :--- | :--- |
| Login gagal: "Database Error" | MySQL XAMPP tidak aktif | Buka XAMPP Control Panel → Start MySQL |
| Login gagal: "Username/Password salah" | Tabel `users` belum di-seed | Re-import `database.sql` ke phpMyAdmin |
| API tidak merespons / 404 | Folder `api/` belum disalin ke `htdocs` | Ulangi Langkah 5 |
| Notifikasi: "Gagal ke Backend API" | Port vite proxy tidak sesuai port XAMPP | Periksa `vite.config.ts` dan sesuaikan port (Langkah 7) |
| Error tabel tidak ditemukan | Import SQL tidak lengkap | Hapus database → buat ulang → re-import `database.sql` |
| `npm run dev` gagal | Node.js belum diinstall / `npm install` belum dijalankan | Jalankan `npm install` di folder proyek |

---

## 📤 Panduan Push Project ke GitHub

Buka terminal pada root direktori proyek (`d:\donwloads\proaktif`):

```bash
# 1. Inisialisasi repositori Git (lakukan sekali saja)
git init

# 2. Tambahkan semua berkas ke staging
git add .

# 3. Commit pertama
git commit -m "feat: initial commit proaktif — pure mysql authentication & complete documentation"

# 4. Ubah nama branch utama menjadi main
git branch -M main

# 5. Hubungkan ke repositori GitHub IntellQueue
git remote add origin https://github.com/IntellQueue/Pro-Aktif-Biro-Administrasi-Provinsi-Banten.git

# 6. Push ke GitHub
git push -u origin main
```

> **Catatan**: Jika sudah pernah `git init` sebelumnya, lewati langkah 1 dan langsung mulai dari langkah 2.
> Jika muncul error "remote already exists", jalankan: `git remote set-url origin https://github.com/IntellQueue/Pro-Aktif-Biro-Administrasi-Provinsi-Banten.git`

---

## 🌐 Panduan Deployment ke Production (Cloud)

### Option A: PHP + MySQL di Cloud Hosting (cPanel / Niagahoster / VPS)

1. Upload folder `api/` ke public directory server: `public_html/api/`
2. Import `database.sql` ke MySQL database via phpMyAdmin cPanel.
3. Edit `api/config.php` di server dengan kredensial MySQL production:
   ```php
   $host = 'localhost';
   $db   = 'nama_database_production';
   $user = 'username_mysql_production';
   $pass = 'password_mysql_production';
   ```
4. Edit `src/services/api.ts` — ubah `API_BASE_URL`:
   ```typescript
   const API_BASE_URL = 'https://domain-anda.com/api';
   ```
5. Build frontend: `npm run build` → Upload folder `dist/` ke `public_html/`.

### Option B: Supabase (PostgreSQL Cloud — Serverless)

1. Buat proyek baru di [supabase.com](https://supabase.com/).
2. Eksekusi DDL tabel dari `database.sql` di **SQL Editor** Supabase.
3. Install Supabase Client:
   ```bash
   npm install @supabase/supabase-js
   ```
4. Buat file `.env`:
   ```env
   VITE_SUPABASE_URL=https://xxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJxxx...
   ```
5. Refaktor `src/services/api.ts` untuk menggunakan Supabase Client.

### Option C: Deploy Frontend ke Vercel / Netlify

1. Push repositori ke GitHub.
2. Hubungkan GitHub repo ke **Vercel** atau **Netlify**.
3. Set **Build Command**: `npm run build`
4. Set **Output Directory**: `dist`
5. Klik Deploy.

---

## 📁 Struktur Direktori Proyek

```
proaktif/
├── api/                        # Backend REST API PHP (untuk XAMPP/Server)
│   ├── config.php              # Konfigurasi koneksi PDO Database MySQL
│   ├── login.php               # Endpoint otentikasi login (pure MySQL)
│   ├── agendas.php             # CRUD Agenda Kerja & Status Kehadiran
│   ├── pejabat.php             # CRUD Data Pejabat & Mutasi
│   ├── documents.php           # CRUD Dokumen & SOP
│   ├── chat.php                # Pesan Koordinasi Real-time
│   ├── presence.php            # Status Presensi Pejabat
│   ├── health.php              # Endpoint Diagnostik Kesehatan Database
│   ├── update_password.php     # Endpoint Update Password Akun
│   └── schema.sql              # Skema SQL cadangan (sama dengan database.sql)
├── database.sql                # ⭐ Berkas SQL UTAMA (import ini ke phpMyAdmin)
├── src/
│   ├── components/
│   │   ├── LoginScreen.tsx     # Halaman Login (Protokoler & Pimpinan)
│   │   ├── ProtokolerPanel.tsx # Dashboard Protokoler (Orbital Hub, Tabel, Manajemen)
│   │   └── PimpinanPanel.tsx   # Executive Mobile View Pimpinan
│   ├── services/
│   │   └── api.ts              # Layer Abstraksi API & Sinkronisasi Database
│   ├── types.ts                # TypeScript Interfaces & Data Models
│   ├── data.ts                 # Konstanta & Data Statis Referensi
│   ├── App.tsx                 # Root App State, Session, & CRUD Handlers
│   └── index.css               # Design System (Tailwind + Custom CSS Animations)
├── vite.config.ts              # Konfigurasi Vite & Proxy API
├── package.json
└── tsconfig.json
```

---

## 📄 Lisensi & Kontribusi

Aplikasi ini dikembangkan untuk kebutuhan Pelayanan Keprotokolan Pemerintah Daerah Provinsi Banten.  
Bebas dikembangkan lebih lanjut oleh tim pengembang Biro IT / Diskominfo.
