DROP DATABASE IF EXISTS acgames;
CREATE DATABASE acgames CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE acgames;

CREATE TABLE categorias(
    codigo INTEGER NOT NULL AUTO_INCREMENT,
    descripcion VARCHAR(255) DEFAULT NULL,
    PRIMARY KEY(codigo)
);

CREATE TABLE usuarios(
    codigo INTEGER NOT NULL AUTO_INCREMENT,
    usuario VARCHAR(32) NOT NULL UNIQUE,
    clave VARCHAR(64) DEFAULT '',
    activo INTEGER DEFAULT 1,
    admin INTEGER DEFAULT 0,
    nombre VARCHAR(64) DEFAULT NULL,
    apellidos VARCHAR(128) DEFAULT NULL,
    domicilio VARCHAR(128) DEFAULT NULL,
    poblacion VARCHAR(64) DEFAULT NULL,
    provincia VARCHAR(32) DEFAULT NULL,
    cp CHAR(5) DEFAULT NULL,
    telefono CHAR(9) DEFAULT NULL,
    forma_pago_preferida VARCHAR(32) DEFAULT NULL,
    titular_pago VARCHAR(128) DEFAULT NULL,
    ultimos_digitos_tarjeta CHAR(4) DEFAULT NULL,
    PRIMARY KEY(codigo)
);

CREATE TABLE productos(
    codigo INTEGER NOT NULL AUTO_INCREMENT,
    nombre VARCHAR(64) DEFAULT NULL,
    descripcion VARCHAR(255) DEFAULT NULL,
    precio DECIMAL(8,2) DEFAULT 0,
    existencias INTEGER DEFAULT 0,
    imagen VARCHAR(255) DEFAULT NULL,
    categoria INTEGER NOT NULL,
    PRIMARY KEY(codigo),
    FOREIGN KEY pertenecea(categoria) REFERENCES categorias(codigo)
);

CREATE TABLE estados(
    codigo INTEGER NOT NULL AUTO_INCREMENT,
    descripcion VARCHAR(16) DEFAULT NULL,
    PRIMARY KEY(codigo)
);

CREATE TABLE pedidos(
    codigo INTEGER NOT NULL AUTO_INCREMENT,
    persona INTEGER NOT NULL,
    fecha DATE DEFAULT (CURRENT_DATE),
    importe DECIMAL(8,2) DEFAULT 0,
    estado INTEGER NOT NULL,
    direccion_envio VARCHAR(255) DEFAULT NULL,
    forma_pago VARCHAR(32) DEFAULT NULL,
    titular_pago VARCHAR(128) DEFAULT NULL,
    ultimos_digitos_tarjeta CHAR(4) DEFAULT NULL,
    PRIMARY KEY(codigo),
    FOREIGN KEY pedidopor(persona) REFERENCES usuarios(codigo),
    FOREIGN KEY enestado(estado) REFERENCES estados(codigo)
);

CREATE TABLE detalle(
    codigo_pedido INTEGER NOT NULL,
    codigo_producto INTEGER NOT NULL,
    unidades INTEGER DEFAULT 1,
    precio_unitario DECIMAL(8,2) DEFAULT 0,
    PRIMARY KEY(codigo_pedido,codigo_producto),
    FOREIGN KEY referentea(codigo_pedido) REFERENCES pedidos(codigo),
    FOREIGN KEY contiene(codigo_producto) REFERENCES productos(codigo)
);

CREATE TABLE mensajes_contacto(
    codigo INTEGER NOT NULL AUTO_INCREMENT,
    nombre VARCHAR(64) NOT NULL,
    email VARCHAR(128) NOT NULL,
    telefono CHAR(9) DEFAULT NULL,
    motivo VARCHAR(32) NOT NULL,
    mensaje VARCHAR(600) NOT NULL,
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
    leido INTEGER DEFAULT 0,
    PRIMARY KEY(codigo)
);