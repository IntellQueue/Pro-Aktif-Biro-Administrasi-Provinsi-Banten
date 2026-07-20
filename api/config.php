<?php
// =========================================================================
// PROAKTIF - PHP BACKEND CONFIG & SECURITY HARDENING (XAMPP PDO)
// =========================================================================

// 1. HTTP Security Headers (Pentest & Production Standard)
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

// Prevent Clickjacking & Framing Attacks
header("X-Frame-Options: SAMEORIGIN");
// Prevent MIME Sniffing Attacks
header("X-Content-Type-Options: nosniff");
// Enable Browser Cross-Site Scripting Filter
header("X-XSS-Protection: 1; mode=block");
// Strict Referrer Policy
header("Referrer-Policy: strict-origin-when-cross-origin");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 2. Database Connection Credentials
$host = 'localhost';
$db   = 'proaktif_db';
$user = 'root';
$pass = '';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false, // Prevent SQL Injection via emulation
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Gagal terhubung ke Database XAMPP. Pastikan MySQL aktif.'
    ]);
    exit();
}
?>
