<?php
// =========================================================================
// PROAKTIF - PURE DATABASE LOGIN API
// 100% Authentication from MySQL `users` & `pejabat` tables
// =========================================================================
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'config.php';

$input = json_decode(file_get_contents('php://input'), true);

$username = trim($input['username'] ?? '');
$password = trim($input['password'] ?? '');

if (empty($username) || empty($password)) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'Username dan Password wajib diisi.'
    ]);
    exit();
}

try {
    // 1. Authenticate against `users` table (database seed credentials)
    $stmt = $pdo->prepare("SELECT id, username, password, role, nama_lengkap FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1");
    $stmt->execute([$username]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($user) {
        $passwordMatch = ($user['password'] === $password) || password_verify($password, $user['password']);
        if ($passwordMatch) {
            echo json_encode([
                'status' => 'success',
                'message' => 'Login berhasil via Database MySQL',
                'user' => [
                    'id' => $user['id'],
                    'username' => $user['username'],
                    'nama_lengkap' => $user['nama_lengkap'],
                    'role' => $user['role']
                ]
            ]);
            exit();
        }
    }

    // 2. Authenticate against `pejabat` table (NIP as password for leadership accounts)
    $pejStmt = $pdo->prepare("SELECT id, nama, jabatan, nip FROM pejabat WHERE LOWER(id) = LOWER(?) OR LOWER(nama) LIKE LOWER(?) OR nip = ? LIMIT 1");
    $pejStmt->execute([$username, '%' . $username . '%', $username]);
    $pejabat = $pejStmt->fetch(PDO::FETCH_ASSOC);

    if ($pejabat) {
        $cleanInputPass = preg_replace('/[^0-9a-zA-Z]/', '', $password);
        $cleanNip = preg_replace('/[^0-9a-zA-Z]/', '', $pejabat['nip']);

        if ($password === $pejabat['nip'] || (!empty($cleanInputPass) && $cleanInputPass === $cleanNip)) {
            echo json_encode([
                'status' => 'success',
                'message' => 'Login Pimpinan berhasil via NIP Database',
                'user' => [
                    'id' => $pejabat['id'],
                    'username' => $pejabat['nama'],
                    'nama_lengkap' => $pejabat['nama'],
                    'role' => 'Pimpinan'
                ]
            ]);
            exit();
        }
    }

    // If no match found in database tables
    http_response_code(401);
    echo json_encode([
        'status' => 'error',
        'message' => '❌ Gagal Login: Username atau Password tidak cocok dengan Database MySQL.'
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Database Query Error: ' . $e->getMessage()
    ]);
}
?>
