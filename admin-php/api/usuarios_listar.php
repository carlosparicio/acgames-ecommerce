<?php
require_once __DIR__ . '/../includes/bd.php';
require_once __DIR__ . '/../includes/seguridad.php';

registrarManejadorErrores();
exigirAdmin();

$conexion = obtenerConexion();
$sql = 'SELECT codigo, usuario, activo, admin, nombre, apellidos, domicilio, poblacion, provincia, cp, telefono,
               forma_pago_preferida, titular_pago, ultimos_digitos_tarjeta
        FROM usuarios
        ORDER BY codigo';
$stmt = $conexion->prepare($sql);
$stmt->execute();

responderJSON([
    'ok' => true,
    'usuarios' => obtenerFilas($stmt)
]);
