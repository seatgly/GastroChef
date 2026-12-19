<?php

require_once __DIR__ . '/../server/auth.php';

start_request('POST', true);
$_SESSION = [];
$params = session_get_cookie_params();
unset($params['lifetime']);
$params['expires'] = time() - 3600;
setcookie(session_name(), '', $params);
if (!session_destroy()) {
    throw new RuntimeException();
}
respond(200, ['user' => null]);
