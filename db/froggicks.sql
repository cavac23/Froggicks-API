-- Ejecutar con psql desde la base postgres. El destino debe ser nuevo.
\set ON_ERROR_STOP on
\encoding UTF8
\if :{?nombre_bd}
\else
    \set nombre_bd froggicks_db
\endif

-- CREACIÓN Y CONEXIÓN A LA BASE DE DATOS
CREATE DATABASE :"nombre_bd" TEMPLATE template0;
\connect :nombre_bd

BEGIN;

-- CREACIÓN DE TABLAS
CREATE TABLE categorias (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion TEXT,
    categoria_padre_id INTEGER,
    CONSTRAINT fk_categoria_padre
        FOREIGN KEY (categoria_padre_id)
        REFERENCES categorias(id),
    CONSTRAINT chk_categoria_padre
        CHECK (id <> categoria_padre_id)
);

CREATE TABLE productos (
	id SERIAL PRIMARY KEY,
	nombre VARCHAR(150) NOT NULL,
	descripcion TEXT,
	precio NUMERIC(10, 2) NOT NULL CHECK (precio > 0),
	stock INTEGER NOT NULL CHECK (stock >= 0) DEFAULT 0,
	imagen TEXT,
	categoria_id INTEGER NOT NULL,
	activo BOOLEAN NOT NULL DEFAULT TRUE,
	CONSTRAINT fk_producto_categoria
	    FOREIGN KEY (categoria_id)
	    REFERENCES categorias(id)
 );

CREATE TABLE clientes (
	id SERIAL PRIMARY KEY,
	nombre VARCHAR(100) NOT NULL,
	apellido VARCHAR(100) NOT NULL, 
	cedula VARCHAR(10) NOT NULL UNIQUE CHECK (LENGTH (cedula) = 10), 
	correo VARCHAR(150) NOT NULL UNIQUE,
	telefono VARCHAR(15) NOT NULL,
	direccion TEXT NOT NULL,
	fecha_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	activo BOOLEAN NOT NULL DEFAULT TRUE,
	password_hash VARCHAR(255),
	rol VARCHAR(20) NOT NULL DEFAULT 'cliente',
	CONSTRAINT chk_cliente_rol 
		CHECK (rol IN ('cliente', 'admin'))
);

CREATE TABLE pedidos (
	id SERIAL PRIMARY KEY,
	cliente_id INTEGER NOT NULL,
	fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	estado VARCHAR(20) NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'enviado', 'entregado')),
	total NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (total >= 0),
	CONSTRAINT fk_pedido_cliente
		FOREIGN KEY (cliente_id)
		REFERENCES clientes (id)
);

CREATE TABLE detalle_pedido (
	id SERIAL PRIMARY KEY,
	pedido_id INTEGER NOT NULL,
	producto_id INTEGER NOT NULL,
	cantidad INTEGER NOT NULL CHECK(cantidad > 0),
	precio_unitario NUMERIC (10, 2) NOT NULL CHECK(precio_unitario > 0),
	subtotal NUMERIC (10, 2) GENERATED ALWAYS AS (cantidad * precio_unitario) STORED,
	CONSTRAINT fk_detalle_pedido
		FOREIGN KEY (pedido_id)
		REFERENCES pedidos(id),
	CONSTRAINT fk_detalle_producto
		FOREIGN KEY (producto_id)
		REFERENCES productos(id)	
);

-- CATEGORÍAS Y SUBCATEGORÍAS
INSERT INTO categorias (id, nombre, descripcion, categoria_padre_id)
VALUES (1, 'Artesanías', 'Creaciones artesanales elaboradas a mano.', NULL),
       (2, 'Materiales', 'Variedad de materiales para empezar tus proyectos.', NULL),
       (3, 'Herramientas', 'Herramientas y accesorios para elaborar tus proyectos.', NULL),
       (4, 'Kits', 'Conjuntos de materiales para desarrollar proyectos creativos.', NULL),
       (5, 'Amigurumis', NULL, 1),
       (6, 'Tejidos', NULL, 1),
       (7, 'Lanas e hilos', NULL, 2),
       (8, 'Telas y fieltros', NULL, 2),
       (9, 'Cintas y pasamanería', NULL, 2),
       (10, 'Pinturas y pigmentos', NULL, 2),
       (11, 'Escarchas y decorativos', NULL, 2),
       (12, 'Materiales para manualidades', NULL, 2),
       (13, 'Pegamentos', NULL, 2),
       (14, 'Rellenos y complementos', NULL, 2),
       (15, 'Crochets y agujas', NULL, 3),
       (16, 'Pinceles', NULL, 3),
       (17, 'Cortadores y tijeras', NULL, 3),
       (18, 'Marcadores de puntos', NULL, 3),
       (19, 'Estuches y organizadores', NULL, 3),
       (20, 'Kits de crochet', NULL, 4),
       (21, 'Kits de pintura', NULL, 4),
       (22, 'Kits de manualidades', NULL, 4),
       (27, 'Figuras de porcelanicrón', 'Figuras decorativas elaboradas a mano en porcelanicrón, llenas de detalles, creatividad y magia.', 1),
       (28, 'Muñequería en tela', 'Muñecos y figuras decorativas elaborados a mano en tela, inspirados en la fantasía y la magia.', 1);

-- PRODUCTOS
INSERT INTO productos (id, nombre, descripcion, precio, stock, imagen, categoria_id, activo)
VALUES (1, 'Sapito "Froggicks" Amigurumi', 'Sapito tejido a crochet de 45 cm de alto, los colores pueden variar', 25.00, 5, '/imagenes/productos/sapito-amigurumi.webp', 5, TRUE),
       (2, 'Lana Jazmín', 'Color verde de 100 gramos', 1.45, 16, '/imagenes/productos/lana-jazmin.webp', 7, TRUE),
       (3, 'Crochet de 3 mm', 'Ganchillo de plástico', 1.00, 4, '/imagenes/productos/crochet-3mm.webp', 15, TRUE),
       (4, 'Set de ganchillos', 'Set de 107 piezas para tejidos', 18.14, 7, '/imagenes/productos/set-de-ganchillos.webp', 20, TRUE),
       (9, 'Pincel plano de fibras sintéticas n.º 8', 'Pincel de mango corto para aplicar acrílico y trazar bordes definidos.', 3.25, 6, '/imagenes/productos/pincel-plano-8.webp', 16, TRUE),
       (10, 'Lienzo de algodón de 20 × 30 cm', 'Lienzo imprimado sobre bastidor de madera, listo para óleo o acrílico.', 7.35, 3, '', 12, TRUE),
       (12, 'Cuenta de madera natural de 4 mm', 'Cuenta perforada para pulseras y collares, por unidad.', 0.01, 0, NULL, 11, TRUE),
       (13, 'Yoshi Amigurumi', 'Adorable personaje tejido a mano en crochet, inspirado en el mundo de los videojuegos.', 30.00, 3, '/imagenes/productos/yoshi-amigurumi.webp', 5, TRUE),
       (14, 'Pequeño "Efelante"', 'Tierno elefante tejido a mano en crochet, ideal para regalar y decorar espacios especiales.', 20.00, 3, '/imagenes/productos/elefante-amigurumi.webp', 5, TRUE),
       (15, 'Funda de Santa Claus', 'Funda decorativa navideña inspirada en Santa Claus, elaborada a mano para darle un toque especial a la Navidad.', 15.00, 4, '/imagenes/productos/funda-santa-claus.webp', 6, TRUE),
       (16, 'Gnomo Navideño', 'Encantador gnomo tejido a crochet inspirado en la magia de la Navidad, ideal para decorar el hogar o guardar pequeños objetos.', 15.00, 5, '/imagenes/productos/gnomo-navideno.webp', 6, TRUE),
       (17, 'Hadas "Winter Lights"', 'Muñecas decorativas inspiradas en el mundo de las hadas, elaboradas a mano con detalles llenos de fantasía y magia.', 40.00, 2, '/imagenes/productos/hadas-artesanales.webp', 28, TRUE),
       (18, 'Incensarios de magos', 'Figuras o incensarios artesanales de magos elaboradas en porcelanicrón, inspiradas en los personajes y las historias del mundo mágico.', 12.00, 2, '/imagenes/productos/magos-de-arcilla.webp', 27, TRUE),
       (19, 'Frida Amigurumi', 'Muñeca tejida a mano en crochet, inspirada en Frida Kahlo y su maravilloso mundo de arte y color.', 45.00, 2, '/imagenes/productos/frida-amigurumi.webp', 5, TRUE),
       (20, 'Nacimiento "Sagrada Familia"', 'Nacimiento elaborado a mano en porcelanicrón, vienen las 4 piezas principales: María, José, Ángel y el niño.', 45.00, 1, '/imagenes/productos/nacimiento-artesanal.webp', 27, TRUE),
       (21, 'Reyes Magos', 'Conjunto artesanal en porcelanicrón de los tres Reyes Magos, elaborado con detalles especiales para complementar la decoración navideña.', 45.00, 1, '/imagenes/productos/reyes-magos.webp', 27, TRUE),
       (22, 'Novios', 'Pareja de novios elaborada en masa de porcelanicrón, ideal como recuerdo de bodas o regalo para una ocasión especial.', 18.00, 1, '/imagenes/productos/pareja-de-novios.webp', 27, TRUE),
       (23, 'La Sirenita Amigurumi', 'Sirenita tejida a mano con delicados detalles, inspirada en el cuento de "La Sirenita" y la fantasía del mundo marino.', 45.00, 2, '/imagenes/productos/sirenita-amigurumi.webp', 5, TRUE),
       (24, 'Pequeño Unicornio Amigurumi', 'Unicornio tejido a mano, lleno de ternura, color y magia, ideal para regalar o decorar espacios especiales.', 12.00, 4, '/imagenes/productos/unicornio-amigurumi.webp', 5, TRUE),
       (25, 'Bruja Amigurumi', 'Brujita tejida a mano, inspirada en el mundo de la magia y la fantasía, con detalles que la hacen especial. Regalo perfecto para cualquier ocasión. ', 18.00, 3, '/imagenes/productos/bruja-amigurumi-mediana.webp', 5, TRUE),
       (26, 'Bruja "Catalina" Amigurumi', 'Brujita Catalina elaborada a mano con la técnica de crochet, llena de encanto, personalidad y magia.', 50.00, 3, '/imagenes/productos/bruja-catalina-amigurumi.webp', 5, TRUE),
       (27, 'Casas de Duendes', 'Casitas decorativas elaboradas a mano en masa de porcelanicrón e inspiradas en los seres elementales de la naturaleza.', 15.00, 5, '/imagenes/productos/casitas-magicas.webp', 27, TRUE),
       (28, 'Dragón "Elliot" Amigurumi', 'Dragón color azul tejido a mano, inspirado en las criaturas mágicas de los cuentos y las leyendas.', 18.00, 3, '/imagenes/productos/dragon-azul-amigurumi.webp', 5, TRUE),
       (29, 'King Boo Amigurumi', 'Personaje inspirado en King Boo, ideales para los amantes de los videojuegos y los personajes de fantasía.', 12.00, 5, '/imagenes/productos/fantasmas-king-boo.webp', 5, TRUE),
       (30, 'Cucurucho', 'Figura artesanal del cucurucho elaborada a mano en porcelana fría, inspirada en una de las tradiciones más representativas de la Semana Santa quiteña.', 18.00, 3, '/imagenes/productos/figura-encapuchada-morada.webp', 27, TRUE),
       (31, 'Duende Mágico', 'Duende decorativo elaborado a mano en tela fieltro y en masa de porcelanicrón, inspirado en los pequeños guardianes de los bosques encantados.', 18.00, 4, '/imagenes/productos/gnomo-artesano.webp', 28, TRUE),
       (32, 'Incensario de Hada', 'Incensarios de hadas elaboradas en masa de porcelanicrón con delicados detalles e inspiradas en los cuentos de fantasía.', 10.00, 4, '/imagenes/productos/hadas-con-varitas.webp', 27, TRUE),
       (33, 'El Principito Amigurumi', 'Personaje tejido a mano e inspirado en El Principito, una figura que representa la imaginación, la amistad y la ternura.', 45.00, 3, '/imagenes/productos/principito-amigurumi.webp', 5, TRUE),
       (34, 'Incensario de Ángel', 'Ángel decorativo elaborado a mano en porcelanicrón, con delicados detalles y un halo dorado que simboliza la luz y la esperanza.', 18.00, 5, '/imagenes/productos/angel-halo-dorado.webp', 27, TRUE);

-- Inicializar las secuencias de la base nueva después de cargar los ID del catálogo.
SELECT setval('categorias_id_seq', MAX(id)) FROM categorias;
SELECT setval('productos_id_seq', MAX(id)) FROM productos;

COMMIT;

-- Para crear el administrador inicial, registrar la cuenta desde la tienda
-- y asignarle el rol según el procedimiento del README del backend.
