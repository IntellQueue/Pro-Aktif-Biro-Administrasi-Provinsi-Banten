<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        try {
            $stmt = $pdo->query("SELECT * FROM pejabat ORDER BY id ASC");
            $pejabat = $stmt->fetchAll();
            echo json_encode(['status' => 'success', 'data' => $pejabat]);
        } catch (\Exception $e) {
            http_response_code(500);
            echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
        }
        break;

    case 'POST':
    case 'PUT':
        try {
            $input = json_decode(file_get_contents('php://input'), true);

            $id = !empty($input['id']) ? $input['id'] : ('PJB-' . rand(1000, 9999));
            $nama = $input['nama'] ?? 'Pejabat Tanpa Nama';
            $jabatan = $input['jabatan'] ?? 'Kepala Dinas';
            $nip = $input['nip'] ?? '-';
            $golongan = $input['golongan'] ?? 'Pembina (IV/a)';
            $noHp = $input['noHp'] ?? $input['no_hp'] ?? '+628120000000';
            $inisial = $input['inisial'] ?? 'PJB';
            $status = $input['status'] ?? 'aktif';

            // Save / Update Pejabat Master
            $stmt = $pdo->prepare("
                INSERT INTO pejabat (id, nama, jabatan, nip, golongan, no_hp, inisial, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE 
                    nama=VALUES(nama), jabatan=VALUES(jabatan), nip=VALUES(nip), 
                    golongan=VALUES(golongan), no_hp=VALUES(no_hp), inisial=VALUES(inisial), status=VALUES(status)
            ");

            $stmt->execute([
                $id, $nama, $jabatan, $nip, $golongan, $noHp, $inisial, $status
            ]);

            // Automatically create / sync User Account for Pimpinan Login
            $defaultPasswordHash = password_hash('pimpinan123', PASSWORD_BCRYPT);
            $userStmt = $pdo->prepare("
                INSERT INTO users (username, password, nama_lengkap, role, pejabat_id)
                VALUES (?, ?, ?, 'Pimpinan', ?)
                ON DUPLICATE KEY UPDATE nama_lengkap=VALUES(nama_lengkap), pejabat_id=VALUES(pejabat_id)
            ");

            $userStmt->execute([
                strtolower($id),
                $defaultPasswordHash,
                $nama,
                $id
            ]);

            echo json_encode(['status' => 'success', 'message' => 'Data Pejabat & Akun Login berhasil disimpan!', 'id' => $id]);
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
                echo json_encode(['status' => 'error', 'message' => 'ID pejabat tidak valid.']);
                exit();
            }

            $stmt = $pdo->prepare("DELETE FROM pejabat WHERE id = :id");
            $stmt->execute(['id' => $id]);

            echo json_encode(['status' => 'success', 'message' => 'Data Pejabat berhasil dihapus dari Database.']);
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
