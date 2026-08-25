<?php
function iniciarSesion(): void
{
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
}

function responderJSON(array $datos, int $codigoHTTP = 200): void
{
    http_response_code($codigoHTTP);
    header('Content-Type: application/json; charset=UTF-8');
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit();
}

function exigirAdmin(): void
{
    iniciarSesion();

    if (!isset($_SESSION['admin_codigo'], $_SESSION['admin_usuario'])) {
        responderJSON([
            'ok' => false,
            'mensaje' => 'No hay una sesión de administrador activa.'
        ], 401);
    }
}

function textoPost(string $campo, int $maximo = 255): string
{
    $valor = filter_input(INPUT_POST, $campo, FILTER_UNSAFE_RAW);

    if ($valor === null || $valor === false) {
        $valor = '';
    }

    $valor = trim((string) $valor);

    if (strlen($valor) > $maximo) {
        $valor = substr($valor, 0, $maximo);
    }

    return $valor;
}

function textoGet(string $campo, int $maximo = 255): string
{
    $valor = filter_input(INPUT_GET, $campo, FILTER_UNSAFE_RAW);

    if ($valor === null || $valor === false) {
        $valor = '';
    }

    $valor = trim((string) $valor);

    if (strlen($valor) > $maximo) {
        $valor = substr($valor, 0, $maximo);
    }

    return $valor;
}

function enteroPost(string $campo, int $defecto = 0): int
{
    $valor = filter_input(INPUT_POST, $campo, FILTER_VALIDATE_INT);

    if ($valor === null || $valor === false) {
        return $defecto;
    }

    return (int) $valor;
}

function enteroGet(string $campo, int $defecto = 0): int
{
    $valor = filter_input(INPUT_GET, $campo, FILTER_VALIDATE_INT);

    if ($valor === null || $valor === false) {
        return $defecto;
    }

    return (int) $valor;
}

function decimalPost(string $campo, float $defecto = 0): float
{
    $valor = filter_input(INPUT_POST, $campo, FILTER_UNSAFE_RAW);

    if ($valor === null || $valor === false || $valor === '') {
        return $defecto;
    }

    $valor = str_replace(',', '.', (string) $valor);

    return is_numeric($valor) ? (float) $valor : $defecto;
}

function registrarManejadorErrores(): void
{
    set_exception_handler(function (Throwable $excepcion) {
        error_log((string) $excepcion);

        responderJSON([
            'ok' => false,
            'mensaje' => 'Error interno del servidor.'
        ], 500);
    });
}
