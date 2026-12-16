<?php

declare(strict_types=1);

ini_set('display_errors', '0');
error_reporting(E_ALL);

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../server/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Метод не поддерживается. Используйте POST.'], JSON_UNESCAPED_UNICODE);
    exit;
}

// Читаем тело запроса (JSON-объект из php://input или FormData из $_POST)
$contentType = $_SERVER['CONTENT_TYPE'] ?? '';
if (stripos($contentType, 'application/json') !== false) {
    $rawBody = file_get_contents('php://input');
    $input = json_decode($rawBody ?: '', true);
    if (!is_array($input) || array_is_list($input)) {
        http_response_code(400);
        echo json_encode(['error' => 'Ожидается JSON-объект.'], JSON_UNESCAPED_UNICODE);
        exit;
    }
} else {
    $input = $_POST;
}

$rawUsername = $input['username'] ?? '';
$rawPhone = $input['phone'] ?? '';
$discount = filter_var($input['discount'] ?? false, FILTER_VALIDATE_BOOLEAN);
$agreement = filter_var($input['agreement'] ?? false, FILTER_VALIDATE_BOOLEAN);
$rawOrderType = $input['orderType'] ?? $input['order_type'] ?? 'online';
$orderType = is_string($rawOrderType) ? trim($rawOrderType) : '';

$errors = [];

// 1. Проверка типа и значения имени
if (!is_string($rawUsername)) {
    $errors['username'] = 'Имя должно быть строкой';
    $username = '';
} else {
    $username = trim($rawUsername);
    $normalizedName = mb_strtolower($username, 'UTF-8');
    $forbiddenNames = ['тест', 'test', 'admin', 'админ'];

    if ($username === '') {
        $errors['username'] = 'Заполните это поле';
    } elseif (mb_strlen($username, 'UTF-8') < 2) {
        $errors['username'] = 'Минимум 2 символа';
    } elseif (mb_strlen($username, 'UTF-8') > 80) {
        $errors['username'] = 'Максимум 80 символов';
    } elseif (in_array($normalizedName, $forbiddenNames, true)) {
        $errors['username'] = 'Укажите настоящее имя';
    }
}

// 2. Проверка типа и значения номера телефона
if (!is_string($rawPhone)) {
    $errors['phone'] = 'Номер телефона должен быть строкой';
    $phone = '';
    $digitsOnly = '';
} else {
    $phone = trim($rawPhone);
    $digitsOnly = preg_replace('/\D/', '', $phone) ?? '';

    if ($phone === '') {
        $errors['phone'] = 'Заполните это поле';
    } elseif (!preg_match('/^\+?[0-9\s\-\(\)]{10,18}$/', $phone) || strlen($digitsOnly) < 10 || strlen($digitsOnly) > 15) {
        $errors['phone'] = 'Номер телефона должен содержать от 10 до 15 цифр';
    }
}


// 3. Проверка согласия и типа заказа
if (!$agreement) {
    $errors['agreement'] = 'Необходимо согласиться с условиями сотрудничества';
}

if (!in_array($orderType, ['phone', 'online'], true)) {
    $errors['orderType'] = 'Недопустимый тип заказа. Доступно: phone или online';
}

if (!empty($errors)) {
    http_response_code(422);
    echo json_encode([
        'error' => 'Проверьте правильность заполнения полей.',
        'errors' => $errors,
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $pdo = db();

    // 4. Серверное правило: сравниваем номера в едином цифровом формате (без скобок, дефисов, пробелов и +)
    $checkStmt = $pdo->prepare(
        "SELECT COUNT(*) FROM orders
         WHERE REGEXP_REPLACE(phone, '[^0-9]', '') = :digits
           AND created_at >= (NOW() - INTERVAL 5 MINUTE)"
    );
    $checkStmt->execute([':digits' => $digitsOnly]);

    if ((int) $checkStmt->fetchColumn() > 0) {
        http_response_code(422);
        echo json_encode([
            'error' => 'Заявка с этим номером уже принята.',
            'errors' => [
                'phone' => 'Заявка с этого номера уже отправлялась менее 5 минут назад',
            ],
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // 5. Сохраняем заявку (в поле phone остаётся исходный читаемый формат)
    $insertStmt = $pdo->prepare(
        'INSERT INTO orders (username, phone, discount, agreement, order_type)
         VALUES (:username, :phone, :discount, :agreement, :order_type)'
    );

    $insertStmt->execute([
        ':username' => $username,
        ':phone' => $phone,
        ':discount' => $discount ? 1 : 0,
        ':agreement' => $agreement ? 1 : 0,
        ':order_type' => $orderType,
    ]);

    $newId = (int) $pdo->lastInsertId();

    $selectStmt = $pdo->prepare(
        'SELECT id, username, phone, discount, agreement, order_type, created_at FROM orders WHERE id = :id'
    );
    $selectStmt->execute([':id' => $newId]);
    $createdOrder = $selectStmt->fetch();

    http_response_code(201);
    echo json_encode($createdOrder, JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Ошибка сервера при сохранении заказа. Попробуйте позже.',
    ], JSON_UNESCAPED_UNICODE);
}
