<?php
require_once __DIR__ . '/config.php';

function obtenerConexion(): mysqli
{
    mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

    $conexion = new mysqli(BD_HOST, BD_USUARIO, BD_CLAVE, BD_NOMBRE, BD_PUERTO);
    $conexion->set_charset('utf8mb4');

    return $conexion;
}

function obtenerFilas(mysqli_stmt $stmt): array
{
    $resultado = $stmt->get_result();
    return $resultado->fetch_all(MYSQLI_ASSOC);
}

function obtenerFila(mysqli_stmt $stmt): ?array
{
    $resultado = $stmt->get_result();
    $fila = $resultado->fetch_assoc();

    return $fila ?: null;
}
