<?php
require_once __DIR__ . '/../includes/bd.php';
require_once __DIR__ . '/../includes/seguridad.php';

registrarManejadorErrores();
exigirAdmin();

$conexion = obtenerConexion();
$sql = 'SELECT p.codigo, p.nombre, p.descripcion, p.precio, p.existencias, p.imagen, p.categoria,
               c.descripcion AS categoria_nombre,
               EXISTS (
                   SELECT 1
                   FROM detalle d
                   WHERE d.codigo_producto = p.codigo
               ) AS en_pedidos
        FROM productos p
        JOIN categorias c ON p.categoria = c.codigo
        ORDER BY p.codigo';
$stmt = $conexion->prepare($sql);
$stmt->execute();

responderJSON([
    'ok' => true,
    'productos' => obtenerFilas($stmt)
]);
