<?php

require_once __DIR__ . '/../server/auth.php';

start_request('POST');
$data = request_data();
$login = $data['login'] ?? null;
$password = $data['password'] ?? null;
$name = is_string($data['name'] ?? null) ? trim($data['name']) : '';
$email = is_string($data['email'] ?? null) ? trim($data['email']) : '';
$errors = [];

if (!valid_login($login)) {
    $errors['login'] = 'От 3 до 32 символов, используйте латиницу, цифры, дефис или подчёркивание.';
}
if (!mb_check_encoding($name, 'UTF-8') || mb_strlen($name, 'UTF-8') < 2 || mb_strlen($name, 'UTF-8') > 80) {
    $errors['name'] = 'Имя должно содержать от 2 до 80 символов.';
}
if (strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Укажите корректный адрес электронной почты.';
}
if (!valid_password($password)) {
    $errors['password'] = 'Нужно от 12 символов до 72 байт UTF-8 без нулевого байта.';
}
if (!is_string($password) || ($data['password_confirm'] ?? null) !== $password) {
    $errors['password_confirm'] = 'Пароли не совпадают.';
}
if ($errors) {
    respond(422, ['error' => 'Проверьте поля регистрации.', 'errors' => $errors]);
}

try {
    $stmt = db()->prepare('INSERT INTO users (login, name, email, password_hash) VALUES (?, ?, ?, ?)');
    $stmt->execute([$login, $name, $email, password_hash($password, PASSWORD_DEFAULT)]);
} catch (PDOException $e) {
    if (($e->errorInfo[1] ?? null) === 1062) {
        respond(422, ['error' => 'Выберите другой логин.', 'errors' => ['login' => 'Логин уже занят.']]);
    }
    throw $e;
}
respond(201, ['message' => 'Аккаунт создан. Введите пароль для входа.']);
