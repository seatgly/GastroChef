<?php

declare(strict_types=1);

ini_set('display_errors', '0');
error_reporting(E_ALL);

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../server/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Метод не поддерживается. Используйте GET.'], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $pdo = db();

    $sql = '
        SELECT
            a.id,
            a.slug,
            a.title,
            a.icon,
            c.slug AS category_slug,
            c.name AS category_name
        FROM advantages a
        INNER JOIN advantage_categories c ON a.category_id = c.id
        ORDER BY a.sort_order ASC, a.id ASC
    ';

    $stmt = $pdo->query($sql);
    $items = $stmt->fetchAll();

    http_response_code(200);
    echo json_encode($items, JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Ошибка сервера при получении преимуществ.'], JSON_UNESCAPED_UNICODE);
}