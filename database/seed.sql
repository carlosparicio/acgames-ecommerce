USE acgames;

INSERT INTO categorias (codigo, descripcion) VALUES
(1, 'PC'),
(2, 'PlayStation'),
(3, 'Xbox'),
(4, 'Nintendo Switch');

INSERT INTO estados (codigo, descripcion) VALUES
(1, 'Cancelado'),
(2, 'Pendiente'),
(3, 'Enviado'),
(4, 'Entregado');

INSERT INTO productos (codigo, nombre, descripcion, precio, existencias, imagen, categoria) VALUES
(1, 'Assassin''s Creed Mirage - PC', 'Aventura de sigilo en Bagdad para PC.', 39.99, 15, 'ac-mirage.jpg', 1),
(2, 'Assassin''s Creed Mirage - PlayStation', 'Aventura de sigilo en Bagdad para PlayStation.', 44.99, 12, 'ac-mirage.jpg', 2),
(3, 'Assassin''s Creed Mirage - Xbox', 'Aventura de sigilo en Bagdad para Xbox.', 44.99, 10, 'ac-mirage.jpg', 3),

(4, 'Assassin''s Creed Valhalla - PC', 'Explora Inglaterra durante la era vikinga en PC.', 34.99, 18, 'ac-valhalla.jpg', 1),
(5, 'Assassin''s Creed Valhalla - PlayStation', 'Explora Inglaterra durante la era vikinga en PlayStation.', 39.99, 14, 'ac-valhalla.jpg', 2),
(6, 'Assassin''s Creed Valhalla - Xbox', 'Explora Inglaterra durante la era vikinga en Xbox.', 39.99, 13, 'ac-valhalla.jpg', 3),

(7, 'Assassin''s Creed Odyssey - PC', 'Una aventura épica en la Antigua Grecia para PC.', 29.99, 20, 'ac-odyssey.jpg', 1),
(8, 'Assassin''s Creed Odyssey - PlayStation', 'Una aventura épica en la Antigua Grecia para PlayStation.', 34.99, 16, 'ac-odyssey.jpg', 2),
(9, 'Assassin''s Creed Odyssey - Xbox', 'Una aventura épica en la Antigua Grecia para Xbox.', 34.99, 15, 'ac-odyssey.jpg', 3),

(10, 'Assassin''s Creed Origins - PC', 'Descubre el origen de la Hermandad en Egipto para PC.', 27.99, 18, 'ac-origins.jpg', 1),
(11, 'Assassin''s Creed Origins - PlayStation', 'Descubre el origen de la Hermandad en Egipto para PlayStation.', 29.99, 14, 'ac-origins.jpg', 2),
(12, 'Assassin''s Creed Origins - Xbox', 'Descubre el origen de la Hermandad en Egipto para Xbox.', 29.99, 14, 'ac-origins.jpg', 3),

(13, 'Assassin''s Creed The Ezio Collection - PlayStation', 'Colección remasterizada de la trilogía de Ezio para PlayStation.', 24.99, 10, 'ac-ezio-collection.jpg', 2),
(14, 'Assassin''s Creed The Ezio Collection - Xbox', 'Colección remasterizada de la trilogía de Ezio para Xbox.', 24.99, 10, 'ac-ezio-collection.jpg', 3),

(15, 'Assassin''s Creed Shadows - PlayStation', 'Viaja al Japón feudal alternando entre sigilo shinobi y combate samurái.', 59.99, 10, 'ac-shadows.jpg', 2),
(16, 'Assassin''s Creed III Remastered - Nintendo Switch', 'Versión remasterizada de Assassin''s Creed III para Nintendo Switch.', 24.99, 7, 'ac3-remastered.jpg', 4);

INSERT INTO usuarios
(codigo, usuario, clave, activo, admin, nombre, apellidos, domicilio, poblacion, provincia, cp, telefono,
 forma_pago_preferida, titular_pago, ultimos_digitos_tarjeta)
VALUES
(1, 'demo', '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4',
 1, 0, 'Demo', 'User', 'Calle Ejemplo 1', 'Valencia', 'Valencia', '46001', '600000000',
 NULL, NULL, NULL),

(2, 'admin', '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4',
 1, 1, 'Admin', 'ACGames', 'Calle Ejemplo 2', 'Valencia', 'Valencia', '46002', '600000001',
 NULL, NULL, NULL);