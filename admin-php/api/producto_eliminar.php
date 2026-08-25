<?php
require_once __DIR__ . '/../includes/bd.php';
require_once __DIR__ . '/../includes/seguridad.php';

registrarManejadorErrores();
exigirAdmin();

$codigo = enteroPost('codigo');

if ($codigo <= 0) {
    responderJSON([
        'ok' => false,
        'mensaje' => 'Producto no válido.'
    ], 400);
}

$conexion = obtenerConexion();

$stmt = $conexion->prepare('SELECT COUNT(*) AS total FROM detalle WHERE codigo_producto = ?');
$stmt->bind_param('i', $codigo);
$stmt->execute();

$fila = obtenerFila($stmt);
$totalPedidos = (int) ($fila['total'] ?? 0);

if ($totalPedidos > 0) {
    responderJSON([
        'ok' => false,
        'mensaje' => 'No se puede eliminar el producto porque aparece en algún pedido. Puedes poner sus existencias a cero.'
    ], 400);
}

$stmt = $conexion->prepare('DELETE FROM productos WHERE codigo = ?');
$stmt->bind_param('i', $codigo);
$stmt->execute();

if ($stmt->affected_rows !== 1) {
    responderJSON([
        'ok' => false,
        'mensaje' => 'No se ha encontrado el producto.'
    ], 404);
}

responderJSON([
    'ok' => true,
    'mensaje' => 'Producto eliminado correctamente.'
]);