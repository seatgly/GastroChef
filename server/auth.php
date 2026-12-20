<?php

declare(strict_types=1);

require_once __DIR__ . '/db.php';

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, array $data): never
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

set_exception_handler(static function (Throwable $exception): never {
    respond(500, ['error' => 'Сервис временно недоступен. Попробуйте позже.']);
});

function start_request(string $method, bool $requiresUser = false): ?array
{
    if ($_SERVER['REQUEST_METHOD'] !== $method) {
        header("Allow: $method");
        respond(405, ['error' => 'Метод не поддерживается.']);
    }

    $secure = getenv('CODESPACES') === 'true'
        || in_array($_SERVER['HTTPS'] ?? '', ['on', '1'], true)
        || (load_config()['secure_cookie'] ?? false);
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_name('gastro_session');
    session_set_cookie_params([
        'path' => '/', 'secure' => $secure, 'httponly' => true, 'samesite' => 'Lax',
    ]);
    if (!session_start()) {
        throw new RuntimeException();
    }

    $user = $_SESSION['user'] ?? null;
    if ($requiresUser && !$user) {
        respond(401, ['error' => 'Войдите в аккаунт для продолжения.']);
    }
    if ($method === 'POST') {
        $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        if (!isset($_SESSION['csrf']) || !hash_equals($_SESSION['csrf'], $token)) {
            respond(403, ['error' => 'Сессия изменилась. Проверьте аккаунт и повторите действие.']);
        }
    }
    return $user;
}

function request_data(): array
{
    if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') === false) {
        return $_POST;
    }
    $data = json_decode(file_get_contents('php://input'));
    if (!is_object($data)) {
        respond(400, ['error' => 'Ожидается JSON-объект.']);
    }
    return (array) $data;
}

function session_data(): array
{
    $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
    return ['user' => $_SESSION['user'] ?? null, 'csrf' => $_SESSION['csrf']];
}

function valid_password(mixed $value): bool
{
    return is_string($value) && strlen($value) <= 72 && !str_contains($value, "\0")
        && mb_check_encoding($value, 'UTF-8') && mb_strlen($value, 'UTF-8') >= 12;
}

function valid_login(mixed $value): bool
{
    return is_string($value) && preg_match('/\A[a-zA-Z0-9_-]{3,32}\z/', $value) === 1;
}
