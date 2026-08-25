<?php
require_once __DIR__ . '/../includes/bd.php';
require_once __DIR__ . '/../includes/seguridad.php';

registrarManejadorErrores();
exigirAdmin();

$conexion = obtenerConexion();

$sql = 'SELECT codigo, nombre, email, telefono, motivo, mensaje, fecha, leido
        FROM mensajes_contacto
        ORDER BY fecha DESC, codigo DESC';

$stmt = $conexion->prepare($sql);
$stmt->execute();

responderJSON([
    'ok' => true,
    'mensajes' => obtenerFilas($stmt)
]);