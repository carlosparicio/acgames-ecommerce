<?php
require_once __DIR__ . '/../includes/bd.php';
require_once __DIR__ . '/../includes/seguridad.php';

registrarManejadorErrores();
exigirAdmin();

$codigo = enteroPost('codigo');
$activo = enteroPost('activo', 1) === 1 ? 1 : 0;

if ($codigo <= 0) {
    responderJSON(['ok' => false, 'mensaje' => 'Usuario no válido.'], 400);
}

$conexion = obtenerConexion();
$stmt = $conexion->prepare('UPDATE usuarios SET activo = ? WHERE codigo = ?');
$stmt->bind_param('ii', $activo, $codigo);
$stmt->execute();

responderJSON([
    'ok' => true,
    'mensaje' => $activo === 1 ? 'Usuario activado.' : 'Usuario desactivado.'
]);
