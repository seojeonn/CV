<?php
header('Content-Type: application/json; charset=utf-8');

$dataFile = __DIR__ . '/../data/cv.json';

if (!file_exists($dataFile)) {
    http_response_code(500);
    echo json_encode(['error' => 'cv.json no encontrado']);
    exit;
}

$content = file_get_contents($dataFile);
if ($content === false) {
    http_response_code(500);
    echo json_encode(['error' => 'No se pudo leer cv.json']);
    exit;
}

$json = json_decode($content, true);
if ($json === null && json_last_error() !== JSON_ERROR_NONE) {
    http_response_code(500);
    echo json_encode(['error' => 'cv.json inválido']);
    exit;
}

echo json_encode($json, JSON_UNESCAPED_UNICODE);
