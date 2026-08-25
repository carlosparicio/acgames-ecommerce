<?php
require_once __DIR__ . '/../includes/bd.php';
require_once __DIR__ . '/../includes/seguridad.php';

registrarManejadorErrores();
exigirAdmin();

$conexion = obtenerConexion();

$resumen = [];
$consultas = [
    'usuarios' => 'SELECT COUNT(*) AS total FROM usuarios',
    'usuariosActivos' => 'SELECT COUNT(*) AS total FROM usuarios WHERE activo = 1',
    'productos' => 'SELECT COUNT(*) AS total FROM productos',
    'pedidos' => 'SELECT COUNT(*) AS total FROM pedidos',
    'pendientes' => "SELECT COUNT(*) AS total FROM pedidos p JOIN estados e ON p.estado = e.codigo WHERE e.descripcion = 'Pendiente'",
    'contactosPendientes' => 'SELECT COUNT(*) AS total FROM mensajes_contacto WHERE leido = 0'
];

foreach ($consultas as $clave => $sql) {
    $resultado = $conexion->query($sql);
    $fila = $resultado->fetch_assoc();
    $resumen[$clave] = (int) $fila['total'];
}

responderJSON([
    'ok' => true,
    'resumen' => $resumen
]);
