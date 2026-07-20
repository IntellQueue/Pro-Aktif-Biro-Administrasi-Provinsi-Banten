<?php
require_once 'config.php';

try {
    $agendasCount = $pdo->query("SELECT COUNT(*) FROM agendas")->fetchColumn();
    $pejabatCount = $pdo->query("SELECT COUNT(*) FROM pejabat")->fetchColumn();
    $dokumenCount = $pdo->query("SELECT COUNT(*) FROM dokumen")->fetchColumn();
    $usersCount = $pdo->query("SELECT COUNT(*) FROM users")->fetchColumn();
    $mysqlVersion = $pdo->query("SELECT VERSION()")->fetchColumn();

    echo json_encode([
        'status' => 'success',
        'database' => $db,
        'mysql_version' => $mysqlVersion,
        'counts' => [
            'agendas' => (int)$agendasCount,
            'pejabat' => (int)$pejabatCount,
            'dokumen' => (int)$dokumenCount,
            'users' => (int)$usersCount
        ],
        'message' => "Terhubung 100% ke MySQL proaktif_db (v$mysqlVersion)"
    ]);
} catch (\Exception $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Gagal menguji database: ' . $e->getMessage()
    ]);
}
?>
