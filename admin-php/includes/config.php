<?php

define('BD_HOST', getenv('ACGAMES_DB_HOST') ?: 'localhost');
define('BD_USUARIO', getenv('ACGAMES_DB_USER') ?: '');
define('BD_CLAVE', getenv('ACGAMES_DB_PASSWORD') ?: '');
define('BD_NOMBRE', getenv('ACGAMES_DB_NAME') ?: 'acgames');
define('BD_PUERTO', (int) (getenv('ACGAMES_DB_PORT') ?: 3306));
