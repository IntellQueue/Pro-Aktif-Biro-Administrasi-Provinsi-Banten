<?php
// =========================================================================
// PROAKTIF - SECURE PASSWORD UPDATE API (BCRYPT ENCRYPTED)
// =========================================================================
require_once 'config.php';

$input = json_decode(file_get_contents('php://input'), true);

$username = trim($input['username'] ?? '');
$oldPassword = trim($input['oldPassword'] ?? '');
$newPassword = trim($input['newPassword'] ?? '');

if (empty($username) || empty($oldPassword) || empty($newPassword)) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Username, password lama, dan password baru wajib diisi.']);
    exit();
}

if (strlen($newPassword) < 6) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Password baru minimal harus 6 karakter untuk memenuhi standar keamanan.']);
    exit();
}

// 1. Fetch user by username or pejabat_id
$stmt = $pdo->prepare("SELECT * FROM users WHERE LOWER(username) = LOWER(:username) OR LOWER(pejabat_id) = LOWER(:username) LIMIT 1");
$stmt->execute(['username' => $username]);
$user = $stmt->fetch();

if (!$user) {
    http_response_code(404);
    echo json_encode(['status' => 'error', 'message' => 'Pengguna tidak ditemukan.']);
    exit();
}

// 2. Verify current password (supports bcrypt, legacy plain, or md5)
$isValid = password_verify($oldPassword, $user['password']) || $oldPassword === $user['password'] || md5($oldPassword) === $user['password'];

if (!$isValid) {
    http_response_code(401);
    echo json_encode(['status' => 'error', 'message' => 'Password lama Anda salah.']);
    exit();
}

// 3. Hash new password using industry-standard BCRYPT algorithm (One-Way Hashing)
$hashedNewPassword = password_hash($newPassword, PASSWORD_BCRYPT, ['cost' => 10]);

// 4. Securely update password in database using PDO Prepared Statement
$updateStmt = $pdo->prepare("UPDATE users SET password = :password WHERE id = :id");
$updateStmt->execute([
    'password' => $hashedNewPassword,
    'id' => $user['id']
]);

echo json_encode([
    'status' => 'success',
    'message' => 'Password berhasil diperbarui dengan enkripsi BCRYPT yang aman!'
]);
?>
