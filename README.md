# ACGames

ACGames es una aplicación web para una tienda ficticia de videojuegos. El proyecto fue desarrollado en la universidad y está formado por dos aplicaciones que comparten la misma base de datos MariaDB:

- Una tienda para clientes desarrollada con Java, Jakarta Servlets, JavaScript, HTML y CSS.
- Un panel de administración desarrollado con PHP y JavaScript.

La aplicación permite consultar el catálogo, gestionar usuarios y carrito, realizar pedidos y administrar productos, usuarios, pedidos y mensajes de contacto.

## Capturas

### Catálogo de productos

![Catálogo de productos de ACGames](docs/tienda-productos.png)

### Carrito y proceso de compra

![Carrito de compra de ACGames](docs/carrito-compra.png)

### Pedidos del usuario

![Historial y detalle de pedidos](docs/area-usuario.png)

### Panel de administración

![Panel de administración de ACGames](docs/panel-admin.png)

## Funcionalidades

### Tienda

- Catálogo de productos con filtros por categoría y texto.
- Registro e inicio de sesión de usuarios.
- Autenticación mediante JWT.
- Carrito almacenado en el navegador.
- Proceso de compra y creación de pedidos.
- Área personal para consultar y modificar los datos del usuario.
- Historial y detalle de pedidos.
- Cancelación de pedidos y productos.
- Formulario de contacto.

### Administración

- Inicio de sesión de administradores.
- Gestión de usuarios.
- Gestión de productos y stock.
- Gestión de pedidos y cambio de estados.
- Filtrado de pedidos por usuario, producto y fecha.
- Consulta de mensajes de contacto.

## Tecnologías utilizadas

**Tienda**

- Java 21
- Jakarta Servlet 6
- Maven
- JavaScript
- HTML
- CSS / Bootstrap
- MariaDB
- Apache Tomcat

**Administración**

- PHP
- JavaScript
- HTML
- CSS / Bootstrap
- MariaDB

## Estructura del proyecto

```text
ACGames-portfolio/
├── admin-php/          # Panel de administración
├── database/           # Esquema y datos de prueba
├── docs/               # Capturas y documentación
├── storefront-javaee/  # Aplicación Java
├── .env.example
└── README.md
```

## Base de datos

El proyecto utiliza una base de datos MariaDB llamada `acgames`.

Para crearla y cargar los datos de prueba:

```bash
mariadb -u root -p < database/schema.sql
mariadb -u root -p acgames < database/seed.sql
```

Los datos iniciales incluyen 16 productos y dos cuentas de demostración:

| Tipo | Usuario | Contraseña |
| --- | --- | --- |
| Cliente | `demo` | `1234` |
| Administrador | `admin` | `1234` |

Estas credenciales están pensadas únicamente para probar el proyecto en local.

## Configuración

Las credenciales de la base de datos y el secreto utilizado para los JWT se obtienen mediante variables de entorno.

Las variables necesarias se encuentran en `.env.example`:

```text
ACGAMES_DB_HOST=localhost
ACGAMES_DB_PORT=3306
ACGAMES_DB_NAME=acgames
ACGAMES_DB_URL=jdbc:mariadb://localhost:3306/acgames
ACGAMES_DB_USER=your_database_user
ACGAMES_DB_PASSWORD=your_database_password
ACGAMES_JWT_SECRET=your_jwt_secret
```

Antes de iniciar las aplicaciones hay que configurar los valores correspondientes en el sistema.

## Ejecutar la tienda

Desde la carpeta `storefront-javaee`:

```bash
mvn clean package
```

Maven generará:

```text
target/acgames-storefront.war
```

El archivo WAR se puede desplegar en un servidor compatible con Jakarta Servlet, como Apache Tomcat 10.1.

En una instalación local de Tomcat, la aplicación estará normalmente disponible en:

```text
http://localhost:8080/acgames-storefront/
```

## Ejecutar el panel de administración

La aplicación PHP necesita tener habilitada la extensión `mysqli`.

Desde la carpeta `admin-php` se puede iniciar con:

```bash
php -S localhost:8000
```

Después estará disponible en:

```text
http://localhost:8000/
```

Las dos aplicaciones deben conectarse a la misma base de datos `acgames`.

## Sobre el proyecto

ACGames fue desarrollado inicialmente como proyecto universitario de desarrollo de aplicaciones web y posteriormente revisado y preparado para incluirlo en mi portfolio.

Es un proyecto académico y de demostración, no una tienda preparada para un entorno de producción.

ACGames es una tienda ficticia. Los nombres, marcas, portadas y otros recursos relacionados con Assassin's Creed pertenecen a sus respectivos titulares y se utilizan únicamente como contenido de demostración dentro del proyecto académico.