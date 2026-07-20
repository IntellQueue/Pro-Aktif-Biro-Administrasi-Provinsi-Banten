<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Method not allowed']);
    exit();
}

$input = json_decode(file_get_contents('php://input'), true);

$agendaId = $input['agenda_id'] ?? $input['agendaId'] ?? null;
$pejabatId = $input['pejabat_id'] ?? $input['pejabatId'] ?? null;
$status = $input['status'] ?? 'Hadir';
$delegasi = $input['delegasi'] ?? null;

if (!$agendaId || !$pejabatId) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'agenda_id dan pejabat_id wajib diisi.']);
    exit();
}

$delegasiNama = $delegasi['nama'] ?? null;
$delegasiJabatan = $delegasi['jabatan'] ?? null;
$delegasiNohp = $delegasi['nohp'] ?? null;
$delegasiAlasan = $delegasi['alasan'] ?? null;

$stmt = $pdo->prepare("
    INSERT INTO agenda_kehadiran (agenda_id, pejabat_id, status_kehadiran, delegasi_nama, delegasi_jabatan, delegasi_nohp, delegasi_alasan)
    VALUES (:agenda_id, :pejabat_id, :status, :delegasi_nama, :delegasi_jabatan, :delegasi_nohp, :delegasi_alasan)
    ON DUPLICATE KEY UPDATE 
        status_kehadiran = :status,
        delegasi_nama = :delegasi_nama,
        delegasi_jabatan = :delegasi_jabatan,
        delegasi_nohp = :delegasi_nohp,
        delegasi_alasan = :delegasi_alasan
");

$stmt->execute([
    'agenda_id' => $agendaId,
    'pejabat_id' => $pejabatId,
    'status' => $status,
    'delegasi_nama' => $delegasiNama,
    'delegasi_jabatan' => $delegasiJabatan,
    'delegasi_nohp' => $delegasiNohp,
    'delegasi_alasan' => $delegasiAlasan
]);

echo json_encode([
    'status' => 'success',
    'message' => 'Status kehadiran berhasil diperbarui di Database XAMPP!',
    'agenda_id' => $agendaId,
    'pejabat_id' => $pejabatId,
    'status_kehadiran' => $status
]);
?>
