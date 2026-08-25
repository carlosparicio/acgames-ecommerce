<?php
require_once __DIR__ . '/../includes/bd.php';
require_once __DIR__ . '/../includes/seguridad.php';

registrarManejadorErrores();
exigirAdmin();

$codigo = enteroPost('codigo');
$activo = enteroPost('activo', 1) === 1 ? 1 : 0;
$admin = enteroPost('admin', 0) === 1 ? 1 : 0;
$nombre = textoPost('nombre', 64);
$apellidos = textoPost('apellidos', 128);
$domicilio = textoPost('domicilio', 128);
$poblacion = textoPost('poblacion', 64);
$provincia = textoPost('provincia', 32);
$cp = textoPost('cp', 5);
$telefono = textoPost('telefono', 9);

if ($codigo <= 0) {
    responderJSON([
        'ok' => false,
        'mensaje' => 'No se ha indicado un usuario válido.'
    ], 400);
}

if ($nombre === '' || $apellidos === '') {
    responderJSON([
        'ok' => false,
        'mensaje' => 'El nombre y los apellidos son obligatorios.'
    ], 400);
}

$conexion = obtenerConexion();
$sql = 'UPDATE usuarios
        SET activo = ?, admin = ?, nombre = ?, apellidos = ?, domicilio = ?, poblacion = ?, provincia = ?, cp = ?, telefono = ?
        WHERE codigo = ?';
$stmt = $conexion->prepare($sql);
$stmt->bind_param('iisssssssi', $activo, $admin, $nombre, $apellidos, $domicilio, $poblacion, $provincia, $cp, $telefono, $codigo);
$stmt->execute();

responderJSON([
    'ok' => true,
    'mensaje' => 'Usuario guardado correctamente.'
]);
