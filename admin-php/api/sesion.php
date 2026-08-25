<?php
require_once __DIR__ . '/../includes/seguridad.php';

iniciarSesion();

if (isset($_SESSION['admin_codigo'], $_SESSION['admin_usuario'])) {
    responderJSON([
        'ok' => true,
        'admin' => [
            'codigo' => $_SESSION['admin_codigo'],
            'usuario' => $_SESSION['admin_usuario'],
            'nombre' => $_SESSION['admin_nombre'] ?? $_SESSION['admin_usuario']
        ]
    ]);
}

responderJSON([
    'ok' => false,
    'mensaje' => 'No hay sesión activa.'
], 401);
