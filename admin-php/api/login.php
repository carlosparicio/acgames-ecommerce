<?php
require_once __DIR__ . '/../includes/bd.php';
require_once __DIR__ . '/../includes/seguridad.php';

registrarManejadorErrores();
iniciarSesion();

$usuario = textoPost('usuario', 32);
$clave = textoPost('clave', 128);

if ($usuario === '' || $clave === '') {
    responderJSON([
        'ok' => false,
        'mensaje' => 'Debes introducir usuario y contraseña.'
    ], 400);
}

$claveHash = hash('sha256', $clave);

$conexion = obtenerConexion();
$sql = 'SELECT codigo, usuario, nombre, apellidos, activo, admin
        FROM usuarios
        WHERE usuario = ? AND clave = ?
        LIMIT 1';
$stmt = $conexion->prepare($sql);
$stmt->bind_param('ss', $usuario, $claveHash);
$stmt->execute();
$fila = obtenerFila($stmt);

if (!$fila) {
    responderJSON([
        'ok' => false,
        'mensaje' => 'Usuario o contraseña incorrectos.'
    ], 401);
}

if ((int) $fila['activo'] !== 1) {
    responderJSON([
        'ok' => false,
        'mensaje' => 'El usuario está desactivado.'
    ], 403);
}

if ((int) $fila['admin'] !== 1) {
    responderJSON([
        'ok' => false,
        'mensaje' => 'Solo pueden acceder usuarios administradores.'
    ], 403);
}

session_regenerate_id(true);
$_SESSION['admin_codigo'] = (int) $fila['codigo'];
$_SESSION['admin_usuario'] = $fila['usuario'];
$_SESSION['admin_nombre'] = trim(($fila['nombre'] ?? '') . ' ' . ($fila['apellidos'] ?? ''));

responderJSON([
    'ok' => true,
    'mensaje' => 'Login correcto.',
    'admin' => [
        'codigo' => $_SESSION['admin_codigo'],
        'usuario' => $_SESSION['admin_usuario'],
        'nombre' => $_SESSION['admin_nombre']
    ]
]);
