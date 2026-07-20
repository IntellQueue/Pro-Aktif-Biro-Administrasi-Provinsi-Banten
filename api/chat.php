<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $agendaId = $_GET['agenda_id'] ?? null;
        if (!$agendaId) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'agenda_id wajib diisi.']);
            exit();
        }

        $stmt = $pdo->prepare("SELECT * FROM chat_messages WHERE agenda_id = :agenda_id ORDER BY id ASC");
        $stmt->execute(['agenda_id' => $agendaId]);
        $chats = $stmt->fetchAll();

        echo json_encode(['status' => 'success', 'data' => $chats]);
        break;

    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);

        $agendaId = $input['agenda_id'] ?? $input['agendaId'] ?? null;
        $senderName = $input['sender_name'] ?? $input['senderName'] ?? 'Staf Protokol';
        $senderRole = $input['sender_role'] ?? $input['senderRole'] ?? 'Protokoler';
        $message = $input['message'] ?? '';
        $timestamp = $input['timestamp'] ?? date('H:i') . ' WIB';

        if (!$agendaId || empty($message)) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'agenda_id dan pesan tidak boleh kosong.']);
            exit();
        }

        $stmt = $pdo->prepare("
            INSERT INTO chat_messages (agenda_id, sender_name, sender_role, message, timestamp)
            VALUES (:agenda_id, :sender_name, :sender_role, :message, :timestamp)
        ");

        $stmt->execute([
            'agenda_id' => $agendaId,
            'sender_name' => $senderName,
            'sender_role' => $senderRole,
            'message' => $message,
            'timestamp' => $timestamp
        ]);

        echo json_encode([
            'status' => 'success',
            'message' => 'Pesan koordinasi terkirim ke Database!',
            'data' => [
                'id' => $pdo->lastInsertId(),
                'agenda_id' => $agendaId,
                'sender_name' => $senderName,
                'sender_role' => $senderRole,
                'message' => $message,
                'timestamp' => $timestamp
            ]
        ]);
        break;

    default:
        http_response_code(405);
        echo json_encode(['status' => 'error', 'message' => 'Method not allowed']);
        break;
}
?>
