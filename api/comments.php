<?php
header('Content-Type: application/json; charset=utf-8');

$method = $_SERVER['REQUEST_METHOD'];
$file = __DIR__ . '/../data/comments.json';

if (!file_exists($file)) {
    file_put_contents($file, json_encode([]));
}

$raw = file_get_contents($file);
$comments = json_decode($raw, true);
if (!is_array($comments)) $comments = [];

$input = json_decode(file_get_contents('php://input'), true);

if ($method === 'GET') {
    echo json_encode($comments, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($method === 'POST') {
    $name = isset($input['name']) ? trim($input['name']) : 'Anónimo';
    $text = isset($input['text']) ? trim($input['text']) : '';

    if ($text === '') {
        http_response_code(400);
        echo json_encode(['error' => 'El texto es obligatorio']);
        exit;
    }

    $new = [
        'id' => time() . rand(100,999),
        'name' => $name,
        'text' => $text,
        'created_at' => date('c')
    ];
    $comments[] = $new;
    file_put_contents($file, json_encode($comments, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX);
    http_response_code(201);
    echo json_encode($new, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($method === 'PUT') {
    if (empty($input['id'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Falta id']);
        exit;
    }
    $id = (string)$input['id'];
    $found = false;
    foreach ($comments as &$c) {
        if ((string)$c['id'] === $id) {
        if (isset($input['text'])) $c['text'] = trim($input['text']);
        if (isset($input['name'])) $c['name'] = trim($input['name']);
        $c['updated_at'] = date('c');
        $found = true;
        break;
        }
    }
    if (!$found) {
        http_response_code(404);
        echo json_encode(['error' => 'Comentario no encontrado']);
        exit;
    }
    file_put_contents($file, json_encode($comments, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX);
    echo json_encode(['ok' => true]);
    exit;
}

if ($method === 'DELETE') {
    $id = isset($_GET['id']) ? $_GET['id'] : (isset($input['id']) ? $input['id'] : null);
    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'Falta id']);
        exit;
    }
  
    $new = [];
    $removed = false;
    foreach ($comments as $c) {
        if ((string)$c['id'] === (string)$id) {
            $removed = true;
            continue;
        }
        $new[] = $c;
    }
    if (!$removed) {
        http_response_code(404);
        echo json_encode(['error' => 'Comentario no encontrado']);
        exit;
    }
    file_put_contents($file, json_encode($new, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX);
    echo json_encode(['ok' => true]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Método no soportado']);
