<?php
require_once __DIR__ . '/../includes/bd.php';
require_once __DIR__ . '/../includes/seguridad.php';

registrarManejadorErrores();
exigirAdmin();

$codigo = enteroPost('codigo');

if ($codigo <= 0) {
    responderJSON(['ok' => false, 'mensaje' => 'Usuario no válido.'], 400);
}

if ($codigo === (int) $_SESSION['admin_codigo']) {
    responderJSON(['ok' => false, 'mensaje' => 'No puedes eliminar el usuario con el que has iniciado sesión.'], 400);
}

$conexion = obtenerConexion();
$stmt = $conexion->prepare('SELECT COUNT(*) AS total FROM pedidos WHERE persona = ?');
$stmt->bind_param('i', $codigo);
$stmt->execute();
$fila = obtenerFila($stmt);

if ((int) $fila['total'] > 0) {
    responderJSON([
        'ok' => false,
        'mensaje' => 'No se puede eliminar porque el usuario tiene pedidos. Puedes desactivarlo.'
    ], 409);
}

$stmt = $conexion->prepare('DELETE FROM usuarios WHERE codigo = ?');
$stmt->bind_param('i', $codigo);
$stmt->execute();

responderJSON([
    'ok' => true,
    'mensaje' => 'Usuario eliminado correctamente.'
]);
