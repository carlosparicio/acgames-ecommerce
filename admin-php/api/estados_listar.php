<?php
require_once __DIR__ . '/../includes/bd.php';
require_once __DIR__ . '/../includes/seguridad.php';

registrarManejadorErrores();
exigirAdmin();

$conexion = obtenerConexion();
$stmt = $conexion->prepare('SELECT codigo, descripcion FROM estados ORDER BY codigo');
$stmt->execute();

responderJSON([
    'ok' => true,
    'estados' => obtenerFilas($stmt)
]);
