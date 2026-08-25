<?php
require_once __DIR__ . '/../includes/bd.php';
require_once __DIR__ . '/../includes/seguridad.php';

registrarManejadorErrores();
exigirAdmin();

$codigoPedido = enteroPost('codigo');

if ($codigoPedido <= 0) {
    responderJSON(['ok' => false, 'mensaje' => 'Pedido no válido.'], 400);
}

$conexion = obtenerConexion();
$conexion->begin_transaction();

try {
    $stmt = $conexion->prepare('SELECT estado FROM pedidos WHERE codigo = ? FOR UPDATE');
    $stmt->bind_param('i', $codigoPedido);
    $stmt->execute();
    $pedido = obtenerFila($stmt);

    if (!$pedido) {
        throw new DomainException('No existe el pedido indicado.');
    }

    if ((int) $pedido['estado'] !== 1) {
        throw new DomainException('Solo se pueden eliminar pedidos cancelados.');
    }

    $stmt = $conexion->prepare('DELETE FROM detalle WHERE codigo_pedido = ?');
    $stmt->bind_param('i', $codigoPedido);
    $stmt->execute();

    $stmt = $conexion->prepare('DELETE FROM pedidos WHERE codigo = ?');
    $stmt->bind_param('i', $codigoPedido);
    $stmt->execute();

    $conexion->commit();

    responderJSON([
        'ok' => true,
        'mensaje' => 'Pedido cancelado eliminado correctamente.'
    ]);
} catch (DomainException $excepcion) {
    $conexion->rollback();

    responderJSON([
        'ok' => false,
        'mensaje' => $excepcion->getMessage()
    ], 400);
} catch (Throwable $excepcion) {
    $conexion->rollback();
    throw $excepcion;
}
