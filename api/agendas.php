<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        try {
            // Fetch all agendas with presence info
            $stmt = $pdo->query("SELECT * FROM agendas ORDER BY tanggal DESC, jam ASC");
            $agendas = $stmt->fetchAll();

            foreach ($agendas as &$agenda) {
                // Fetch presence status for each agenda
                $presStmt = $pdo->prepare("
                    SELECT k.*, p.nama, p.jabatan, p.inisial 
                    FROM agenda_kehadiran k
                    JOIN pejabat p ON k.pejabat_id = p.id
                    WHERE k.agenda_id = :agenda_id
                ");
                $presStmt->execute(['agenda_id' => $agenda['id']]);
                $attendanceRows = $presStmt->fetchAll();

                $attendanceMap = [];
                foreach ($attendanceRows as $row) {
                    $attendanceMap[$row['pejabat_id']] = [
                        'status' => $row['status_kehadiran'],
                        'delegasi' => $row['delegasi_nama'] ? [
                            'nama' => $row['delegasi_nama'],
                            'jabatan' => $row['delegasi_jabatan'],
                            'nohp' => $row['delegasi_nohp'],
                            'alasan' => $row['delegasi_alasan']
                        ] : null
                    ];
                }
                $agenda['kehadiran'] = $attendanceMap;

                // Fetch chat messages
                $chatStmt = $pdo->prepare("SELECT * FROM chat_messages WHERE agenda_id = :agenda_id ORDER BY id ASC");
                $chatStmt->execute(['agenda_id' => $agenda['id']]);
                $agenda['liveChat'] = $chatStmt->fetchAll();
            }

            echo json_encode(['status' => 'success', 'data' => $agendas]);
        } catch (\Exception $e) {
            http_response_code(500);
            echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
        }
        break;

    case 'POST':
    case 'PUT':
        try {
            $input = json_decode(file_get_contents('php://input'), true);

            $judul = !empty($input['judul']) ? $input['judul'] : 'Agenda Tanpa Judul';
            $tanggal = !empty($input['tanggal']) ? $input['tanggal'] : date('Y-m-d');
            $jam = !empty($input['jam']) ? $input['jam'] : date('H:i');
            $id = !empty($input['id']) ? $input['id'] : ('EVT-' . rand(1000, 9999));
            
            $stmt = $pdo->prepare("
                INSERT INTO agendas (id, judul, tanggal, jam, kategori, tempat, koordinat, dresscode, deskripsi, prioritas, status, pic, undangan, crew, estimasi_peserta)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE 
                    judul=VALUES(judul), tanggal=VALUES(tanggal), jam=VALUES(jam), kategori=VALUES(kategori), tempat=VALUES(tempat), 
                    koordinat=VALUES(koordinat), dresscode=VALUES(dresscode), deskripsi=VALUES(deskripsi), prioritas=VALUES(prioritas), 
                    status=VALUES(status), pic=VALUES(pic), undangan=VALUES(undangan), crew=VALUES(crew), estimasi_peserta=VALUES(estimasi_peserta)
            ");

            $stmt->execute([
                $id,
                $judul,
                $tanggal,
                $jam,
                $input['kategori'] ?? 'Rapat Koordinasi',
                $input['tempat'] ?? 'Gedung Pemprov Banten',
                $input['koordinat'] ?? '-6.162, 106.143',
                $input['dresscode'] ?? 'Batik Banten',
                $input['deskripsi'] ?? '',
                $input['prioritas'] ?? 'Sedang',
                $input['status'] ?? 'Akan Datang',
                $input['pic'] ?? 'Tim Protokol Banten',
                $input['undangan'] ?? 'UNDANGAN.pdf',
                $input['crew'] ?? 'Tim Kawal Utama',
                $input['estimasiPeserta'] ?? $input['estimasi_peserta'] ?? 50
            ]);

            // Seed initial attendance for main pejabat if missing
            $pejabatStmt = $pdo->query("SELECT id FROM pejabat");
            $pejabats = $pejabatStmt->fetchAll();
            foreach ($pejabats as $p) {
                $pdo->prepare("INSERT IGNORE INTO agenda_kehadiran (agenda_id, pejabat_id, status_kehadiran) VALUES (?, ?, 'Menunggu')")
                    ->execute([$id, $p['id']]);
            }

            echo json_encode(['status' => 'success', 'message' => 'Agenda berhasil disimpan ke Database XAMPP!', 'id' => $id]);
        } catch (\Exception $e) {
            http_response_code(500);
            echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
        }
        break;

    case 'DELETE':
        try {
            $id = $_GET['id'] ?? null;
            if (!$id) {
                http_response_code(400);
                echo json_encode(['status' => 'error', 'message' => 'ID agenda tidak ditemukan.']);
                exit();
            }

            $stmt = $pdo->prepare("DELETE FROM agendas WHERE id = :id");
            $stmt->execute(['id' => $id]);

            echo json_encode(['status' => 'success', 'message' => 'Agenda berhasil dihapus dari Database.']);
        } catch (\Exception $e) {
            http_response_code(500);
            echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['status' => 'error', 'message' => 'Method not allowed.']);
        break;
}
?>
