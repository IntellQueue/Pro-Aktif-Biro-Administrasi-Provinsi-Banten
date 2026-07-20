-- =========================================================================
-- DATABASE SCHEMA: PROAKTIF (Sistem e-Protokol Pemprov Banten)
-- Berkas SQL resmi repositori untuk diimport di MySQL / phpMyAdmin
-- =========================================================================

CREATE DATABASE IF NOT EXISTS `proaktif_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `proaktif_db`;

-- 1. TABEL USERS (Akun Otentikasi Login Protokol & Pimpinan)
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(100) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `nama_lengkap` VARCHAR(150) NOT NULL,
  `role` ENUM('Protokoler', 'Pimpinan', 'Ajudan') NOT NULL DEFAULT 'Protokoler',
  `pejabat_id` VARCHAR(50) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed Data 3 User Default untuk Testing Protokol & Pimpinan
INSERT INTO `users` (`username`, `password`, `nama_lengkap`, `role`, `pejabat_id`) VALUES
('protokol', 'admin123', 'Staf Admin Keprotokolan Utama', 'Protokoler', NULL),
('pimpinan', 'pimpinan123', 'Gubernur Banten', 'Pimpinan', 'PJB-01'),
('PJB-01', '197001012000031001', 'Gubernur Banten (via NIP)', 'Pimpinan', 'PJB-01')
ON DUPLICATE KEY UPDATE `password`=VALUES(`password`), `nama_lengkap`=VALUES(`nama_lengkap`), `role`=VALUES(`role`);

-- 2. TABEL PEJABAT (Master Data Pimpinan & Pejabat Daerah)
CREATE TABLE IF NOT EXISTS `pejabat` (
  `id` VARCHAR(50) PRIMARY KEY,
  `nama` VARCHAR(150) NOT NULL,
  `jabatan` VARCHAR(150) NOT NULL,
  `nip` VARCHAR(50) NOT NULL UNIQUE,
  `golongan` VARCHAR(100) DEFAULT 'Pembina Utama (IV/e)',
  `noHP` VARCHAR(30) DEFAULT '+62811',
  `foto` TEXT NULL,
  `inisial` VARCHAR(10) NOT NULL,
  `status` ENUM('aktif', 'nonaktif', 'pensiun', 'mpp') DEFAULT 'aktif',
  `riwayat_jabatan` JSON NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed Master Pejabat Banten
INSERT INTO `pejabat` (`id`, `nama`, `jabatan`, `nip`, `golongan`, `noHP`, `inisial`, `status`) VALUES
('PJB-01', 'Gubernur Banten', 'Gubernur Banten', '197001012000031001', 'Pembina Utama (IV/e)', '+628111000111', 'GB', 'aktif'),
('PJB-02', 'Wakil Gubernur Banten', 'Wakil Gubernur Banten', '197205102001031002', 'Pembina Utama Madya (IV/d)', '+628111000222', 'WG', 'aktif'),
('PJB-03', 'Sekretaris Daerah Banten', 'Sekretaris Daerah Provinsi Banten', '196803151994031003', 'Pembina Utama (IV/e)', '+628111000333', 'SD', 'aktif')
ON DUPLICATE KEY UPDATE `nama`=VALUES(`nama`), `jabatan`=VALUES(`jabatan`), `nip`=VALUES(`nip`);

-- 3. TABEL AGENDAS (Master Kegiatan Protokol)
CREATE TABLE IF NOT EXISTS `agendas` (
  `id` VARCHAR(50) PRIMARY KEY,
  `judul` VARCHAR(255) NOT NULL,
  `tanggal` DATE NOT NULL,
  `jam` TIME NOT NULL,
  `kategori` VARCHAR(100) NOT NULL DEFAULT 'Rapat Koordinasi',
  `tempat` VARCHAR(255) NOT NULL,
  `koordinat` VARCHAR(100) DEFAULT '-6.162, 106.143',
  `dresscode` VARCHAR(100) DEFAULT 'Batik Banten',
  `deskripsi` TEXT NULL,
  `prioritas` ENUM('Tinggi', 'Sedang', 'Rendah') DEFAULT 'Sedang',
  `status` ENUM('Akan Datang', 'Berlangsung', 'Selesai', 'Dibatalkan') DEFAULT 'Akan Datang',
  `pic` VARCHAR(150) DEFAULT 'Biro Adpim Banten',
  `undangan` VARCHAR(255) DEFAULT 'Undangan.pdf',
  `crew` VARCHAR(255) DEFAULT 'Tim Kawal Utama',
  `estimasi_peserta` INT DEFAULT 50,
  `peserta_ids` JSON NULL,
  `dokumen_ids` JSON NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. TABEL AGENDA KEHADIRAN (Relasi Agenda <-> Pejabat)
CREATE TABLE IF NOT EXISTS `agenda_kehadiran` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `agenda_id` VARCHAR(50) NOT NULL,
  `pejabat_id` VARCHAR(50) NOT NULL,
  `status_kehadiran` ENUM('Hadir', 'OTW', 'Diwakilkan', 'Tunda', 'Batal', 'Menunggu') DEFAULT 'Menunggu',
  `delegasi_nama` VARCHAR(150) NULL,
  `delegasi_jabatan` VARCHAR(150) NULL,
  `delegasi_nohp` VARCHAR(30) NULL,
  `delegasi_alasan` TEXT NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_agenda_pejabat` (`agenda_id`, `pejabat_id`),
  FOREIGN KEY (`agenda_id`) REFERENCES `agendas`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`pejabat_id`) REFERENCES `pejabat`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. TABEL DOKUMEN (Arsip, SOP, Rundown, Regulasi)
CREATE TABLE IF NOT EXISTS `dokumen` (
  `id` VARCHAR(50) PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `type` VARCHAR(50) NOT NULL DEFAULT 'Rundown',
  `size` VARCHAR(30) NOT NULL DEFAULT '1.5 MB',
  `uploaded_at` VARCHAR(50) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. TABEL CHAT MESSAGES (Pesan Koordinasi Real-time Per Agenda)
CREATE TABLE IF NOT EXISTS `chat_messages` (
  `id` VARCHAR(100) NOT NULL PRIMARY KEY,
  `agenda_id` VARCHAR(50) NOT NULL,
  `sender_name` VARCHAR(150) NOT NULL,
  `sender_role` VARCHAR(50) NOT NULL,
  `message` TEXT NOT NULL,
  `timestamp` VARCHAR(20) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`agenda_id`) REFERENCES `agendas`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
