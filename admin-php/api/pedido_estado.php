<?php
require_once __DIR__ . '/../includes/bd.php';
require_once __DIR__ . '/../includes/seguridad.php';

registrarManejadorErrores();
exigirAdmin();

$codigoPedido = enteroPost('codigo');
$nuevoEstado = enteroPost('estado');

if ($codigoPedido <= 0 || $nuevoEstado <= 0) {
    responderJSON(['ok' => false, 'mensaje' => 'Pedido o estado no válido.'], 400);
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

    $estadoAnterior = (int) $pedido['estado'];

    $stmt = $conexion->prepare('SELECT codigo FROM estados WHERE codigo = ?');
    $stmt->bind_param('i', $nuevoEstado);
    $stmt->execute();

    if (!obtenerFila($stmt)) {
        throw new DomainException('El estado indicado no existe.');
    }

    if ($nuevoEstado === 1 && $estadoAnterior !== 1) {
        $stmt = $conexion->prepare('SELECT codigo_producto, unidades FROM detalle WHERE codigo_pedido = ?');
        $stmt->bind_param('i', $codigoPedido);
        $stmt->execute();
        $detalles = obtenerFilas($stmt);

        $stmtStock = $conexion->prepare('UPDATE productos SET existencias = existencias + ? WHERE codigo = ?');

        foreach ($detalles as $detalle) {
            $unidades = (int) $detalle['unidades'];
            $producto = (int) $detalle['codigo_producto'];

            $stmtStock->bind_param('ii', $unidades, $producto);
            $stmtStock->execute();
        }
    } elseif ($estadoAnterior === 1 && $nuevoEstado !== 1) {
        $stmt = $conexion->prepare('SELECT codigo_producto, unidades FROM detalle WHERE codigo_pedido = ?');
        $stmt->bind_param('i', $codigoPedido);
        $stmt->execute();
        $detalles = obtenerFilas($stmt);

        $stmtStock = $conexion->prepare(
            'UPDATE productos
             SET existencias = existencias - ?
             WHERE codigo = ? AND existencias >= ?'
        );

        foreach ($detalles as $detalle) {
            $unidades = (int) $detalle['unidades'];
            $producto = (int) $detalle['codigo_producto'];

            $stmtStock->bind_param('iii', $unidades, $producto, $unidades);
            $stmtStock->execute();

            if ($stmtStock->affected_rows !== 1) {
                throw new DomainException('No hay stock suficiente para reactivar el pedido.');
            }
        }
    }

    $stmt = $conexion->prepare('UPDATE pedidos SET estado = ? WHERE codigo = ?');
    $stmt->bind_param('ii', $nuevoEstado, $codigoPedido);
    $stmt->execute();

    $conexion->commit();

    responderJSON([
        'ok' => true,
        'mensaje' => 'Estado del pedido actualizado correctamente.'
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
