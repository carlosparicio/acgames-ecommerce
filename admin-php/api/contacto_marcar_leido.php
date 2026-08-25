<?php
require_once __DIR__ . '/../includes/bd.php';
require_once __DIR__ . '/../includes/seguridad.php';

registrarManejadorErrores();
exigirAdmin();

$codigo = enteroPost('codigo');

if ($codigo <= 0) {
    responderJSON([
        'ok' => false,
        'mensaje' => 'Consulta de contacto no válida.'
    ], 400);
}

$conexion = obtenerConexion();

$stmt = $conexion->prepare('UPDATE mensajes_contacto SET leido = 1 WHERE codigo = ?');
$stmt->bind_param('i', $codigo);
$stmt->execute();

if ($stmt->affected_rows !== 1) {
    responderJSON([
        'ok' => false,
        'mensaje' => 'No se ha encontrado la consulta de contacto.'
    ], 404);
}

responderJSON([
    'ok' => true,
    'mensaje' => 'Consulta marcada como leída.'
]);