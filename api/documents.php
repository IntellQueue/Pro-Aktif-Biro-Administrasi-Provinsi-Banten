<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        try {
            $stmt = $pdo->query("SELECT * FROM dokumen ORDER BY created_at DESC");
            $documents = $stmt->fetchAll();
            echo json_encode(['status' => 'success', 'data' => $documents]);
        } catch (\Exception $e) {
            http_response_code(500);
            echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
        }
        break;

    case 'POST':
    case 'PUT':
        try {
            $input = json_decode(file_get_contents('php://input'), true);

            if (empty($input['name'])) {
                http_response_code(400);
                echo json_encode(['status' => 'error', 'message' => 'Nama dokumen wajib diisi.']);
                exit();
            }

            $id = $input['id'] ?? ('DOC-' . rand(100, 999));
            $name = $input['name'];
            $type = $input['type'] ?? 'Rundown';
            $size = $input['size'] ?? '1.2 MB';
            $uploadedAt = $input['uploaded_at'] ?? $input['uploadedAt'] ?? date('d M Y');
            $filePath = $input['file_path'] ?? $input['filePath'] ?? null;

            $stmt = $pdo->prepare("
                INSERT INTO dokumen (id, name, type, size, uploaded_at, file_path)
                VALUES (?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE name=VALUES(name), type=VALUES(type), size=VALUES(size), uploaded_at=VALUES(uploaded_at)
            ");

            $stmt->execute([
                $id,
                $name,
                $type,
                $size,
                $uploadedAt,
                $filePath
            ]);

            echo json_encode(['status' => 'success', 'message' => 'Dokumen berhasil tersimpan di Database XAMPP!', 'id' => $id]);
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
                echo json_encode(['status' => 'error', 'message' => 'ID dokumen tidak ditemukan.']);
                exit();
            }

            $stmt = $pdo->prepare("DELETE FROM dokumen WHERE id = :id");
            $stmt->execute(['id' => $id]);

            echo json_encode(['status' => 'success', 'message' => 'Dokumen berhasil dihapus dari Database.']);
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
