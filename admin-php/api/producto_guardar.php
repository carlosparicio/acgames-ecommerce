<?php
require_once __DIR__ . '/../includes/bd.php';
require_once __DIR__ . '/../includes/seguridad.php';

registrarManejadorErrores();
exigirAdmin();

$codigo = enteroPost('codigo');
$nombre = textoPost('nombre', 64);
$descripcion = textoPost('descripcion', 255);
$precio = decimalPost('precio');
$existencias = enteroPost('existencias');
$imagen = textoPost('imagen', 255);
$categoria = enteroPost('categoria');

if ($nombre === '' || $descripcion === '' || $precio < 0 || $existencias < 0 || $categoria <= 0) {
    responderJSON([
        'ok' => false,
        'mensaje' => 'Revisa los datos del producto.'
    ], 400);
}

$conexion = obtenerConexion();

if ($codigo > 0) {
    $sql = 'UPDATE productos
            SET nombre = ?, descripcion = ?, precio = ?, existencias = ?, imagen = ?, categoria = ?
            WHERE codigo = ?';
    $stmt = $conexion->prepare($sql);
    $stmt->bind_param('ssdisii', $nombre, $descripcion, $precio, $existencias, $imagen, $categoria, $codigo);
    $stmt->execute();

    responderJSON([
        'ok' => true,
        'mensaje' => 'Producto modificado correctamente.'
    ]);
}

$sql = 'INSERT INTO productos (nombre, descripcion, precio, existencias, imagen, categoria)
        VALUES (?, ?, ?, ?, ?, ?)';
$stmt = $conexion->prepare($sql);
$stmt->bind_param('ssdisi', $nombre, $descripcion, $precio, $existencias, $imagen, $categoria);
$stmt->execute();

responderJSON([
    'ok' => true,
    'mensaje' => 'Producto creado correctamente.'
]);
