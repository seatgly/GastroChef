<?php

require_once __DIR__ . '/../server/auth.php';

start_request('GET');
respond(200, session_data());
