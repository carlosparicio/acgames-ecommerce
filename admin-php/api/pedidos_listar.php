<?php
require_once __DIR__ . '/../includes/bd.php';
require_once __DIR__ . '/../includes/seguridad.php';

registrarManejadorErrores();
exigirAdmin();

$usuario = enteroGet('usuario');
$producto = enteroGet('producto');
$fecha = textoGet('fecha', 10);
$operadorFecha = textoGet('operadorFecha', 2);
$modo = strtoupper(textoGet('modo', 3));

if (!in_array($modo, ['AND', 'OR'], true)) {
    $modo = 'AND';
}

$condiciones = [];
$tipos = '';
$valores = [];

if ($usuario > 0) {
    $condiciones[] = 'p.persona = ?';
    $tipos .= 'i';
    $valores[] = $usuario;
}

if ($producto > 0) {
    $condiciones[] = 'EXISTS (SELECT 1 FROM detalle d2 WHERE d2.codigo_pedido = p.codigo AND d2.codigo_producto = ?)';
    $tipos .= 'i';
    $valores[] = $producto;
}

if ($fecha !== '' && preg_match('/^\d{4}-\d{2}-\d{2}$/', $fecha)) {
    if (!in_array($operadorFecha, ['=', '<=', '>='], true)) {
        $operadorFecha = '=';
    }

    $condiciones[] = "p.fecha $operadorFecha ?";
    $tipos .= 's';
    $valores[] = $fecha;
}

$conexion = obtenerConexion();
$sql = 'SELECT p.codigo, p.persona, p.fecha, p.importe, p.estado, p.direccion_envio, p.forma_pago,
               p.titular_pago, p.ultimos_digitos_tarjeta,
               e.descripcion AS estado_descripcion,
               u.usuario, u.nombre, u.apellidos
        FROM pedidos p
        JOIN usuarios u ON p.persona = u.codigo
        JOIN estados e ON p.estado = e.codigo';

if (count($condiciones) > 0) {
    $conector = $modo === 'OR' ? ' OR ' : ' AND ';
    $sql .= ' WHERE ' . implode($conector, $condiciones);
}

$sql .= ' ORDER BY p.fecha DESC, p.codigo DESC';
$stmt = $conexion->prepare($sql);

if ($tipos !== '') {
    $stmt->bind_param($tipos, ...$valores);
}

$stmt->execute();
$pedidos = obtenerFilas($stmt);

$sqlDetalle = 'SELECT d.codigo_producto, pr.nombre AS producto, d.unidades, d.precio_unitario,
                      (d.unidades * d.precio_unitario) AS subtotal
               FROM detalle d
               JOIN productos pr ON d.codigo_producto = pr.codigo
               WHERE d.codigo_pedido = ?
               ORDER BY pr.nombre';
$stmtDetalle = $conexion->prepare($sqlDetalle);

foreach ($pedidos as &$pedido) {
    $codigoPedido = (int) $pedido['codigo'];
    $stmtDetalle->bind_param('i', $codigoPedido);
    $stmtDetalle->execute();
    $pedido['productos'] = obtenerFilas($stmtDetalle);
}
unset($pedido);

$resUsuarios = $conexion->query('SELECT codigo, usuario, nombre, apellidos FROM usuarios ORDER BY usuario');
$resProductos = $conexion->query('SELECT codigo, nombre FROM productos ORDER BY nombre');

responderJSON([
    'ok' => true,
    'pedidos' => $pedidos,
    'usuarios' => $resUsuarios->fetch_all(MYSQLI_ASSOC),
    'productosFiltro' => $resProductos->fetch_all(MYSQLI_ASSOC)
]);
