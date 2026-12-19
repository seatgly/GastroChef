<?php

require_once __DIR__ . '/../server/auth.php';

start_request('POST');
$data = request_data();
$login = $data['login'] ?? null;
$password = $data['password'] ?? null;
$account = false;
if (valid_login($login) && valid_password($password)) {
    $stmt = db()->prepare('SELECT id, login, name, password_hash FROM users WHERE login = ?');
    $stmt->execute([$login]);
    $account = $stmt->fetch();
}
if (!$account || !password_verify($password, $account['password_hash'])) {
    respond(401, ['error' => 'Неверный логин или пароль.']);
}

if (!session_regenerate_id(true)) {
    throw new RuntimeException();
}
$_SESSION = ['user' => [
    'id' => (int) $account['id'], 'login' => $account['login'], 'name' => $account['name'],
]];
respond(200, session_data());
