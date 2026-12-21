# Froggicks Ecuador | Backend

Froggicks Ecuador es mi emprendimiento personal de artesanías, amigurumis y materiales para manualidades. Como proyecto final de Desarrollo Web II del ITQ, desarrollé una tienda web para mostrar mis productos y recibir pedidos.

Esta API conecta la [tienda web](https://github.com/cavac23/froggicks-web) con PostgreSQL. Gestiona el catálogo, las cuentas y los pedidos. Al confirmar una compra, registra los productos del pedido y descuenta las existencias.

## Tecnologías

- Node.js y Express para la API REST
- PostgreSQL y `pg` para la base de datos
- bcryptjs para proteger las contraseñas
- JSON Web Token (JWT) para las sesiones
- pnpm para instalar las dependencias

## Instalación

Usé Node.js 24.22.1, pnpm 12.23.0 y PostgreSQL 18.6. Necesitas el cliente `psql` y un usuario de PostgreSQL con permiso para crear bases de datos.

Abre PowerShell en la carpeta `Froggicks-API` e instala las dependencias.

```powershell
pnpm install
```

## Crear la base de datos

Si ya tienes la base de Froggicks con tus datos, pasa a la configuración del archivo `.env`.

Para una instalación nueva, inicia PostgreSQL y comprueba que puedes ejecutar `psql --version`. Si Windows no reconoce el comando, agrega la carpeta `bin` de PostgreSQL al PATH.

Ejecuta el siguiente comando con un nombre de base que todavía no exista. Si tu usuario es distinto de `postgres`, cambia el valor que sigue a `-U`.

```powershell
psql -X -h localhost -p 5432 -U postgres -d postgres -v nombre_bd=froggicks_db -f .\db\froggicks.sql
```

Introduce tu contraseña cuando la solicite PostgreSQL. El script crea la base, se conecta a ella y prepara las tablas `categorias`, `productos`, `clientes`, `pedidos` y `detalle_pedido`. Incluye 24 categorías y subcategorías en total y 29 productos. Las cuentas y los pedidos empiezan vacíos.

## Configurar el archivo .env

Si aún no tienes un archivo `.env`, copia la plantilla.

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Abre `.env` y completa estos valores.

| Variable | Valor para trabajar en tu equipo |
| --- | --- |
| PORT | 3000 |
| DB_HOST | localhost |
| DB_PORT | 5432 |
| DB_USER | Usuario de PostgreSQL con acceso a las tablas y secuencias |
| DB_PASSWORD | Contraseña de ese usuario |
| DB_NAME | froggicks_db o el nombre que elegiste |
| JWT_SECRET | Clave privada para firmar los tokens |
| JWT_EXPIRES_IN | 2h |

Para generar una nueva clave para `JWT_SECRET`, ejecuta este comando y copia el resultado en tu archivo `.env`.

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

No compartas el archivo `.env`, las contraseñas ni los tokens.

## Ejecutar la API

```powershell
pnpm start
```

También puedes usar `pnpm dev` para reiniciar la API automáticamente cuando cambies el código.

Abre [el catálogo de la API](http://localhost:3000/productos). Deja la terminal abierta y sigue las [instrucciones del frontend](https://github.com/cavac23/froggicks-web#iniciar-la-tienda) en otra terminal.

## Crear el primer administrador

1. [Registra tu cuenta](http://localhost:4200/registro) en la tienda. Usa una contraseña única. La cuenta se crea con el rol de cliente.
2. Abre la base de Froggicks en pgAdmin o en `psql`. Reemplaza el correo de ejemplo por el tuyo en minúsculas y ejecuta la consulta.

```sql
SELECT current_database();

SELECT id, correo, rol, activo
FROM clientes
WHERE correo = 'elena.paredes@example.com';
```

3. Comprueba que estás en la base correcta y que aparece una sola cuenta con tu correo. Sustituye el ID y el correo del ejemplo por los de esa cuenta.

```sql
UPDATE clientes
SET rol = 'admin'
WHERE id = 1
  AND correo = 'elena.paredes@example.com'
  AND activo = TRUE
  AND rol = 'cliente'
  AND password_hash IS NOT NULL
RETURNING id, rol;
```

4. Verifica que la consulta devuelva una fila con el rol `admin`. Si ya habías iniciado sesión, ciérrala y vuelve a entrar para ver los paneles de administración.

## Usar Postman

Importa [la colección FROGGICKS](postman/FROGGICKS.postman_collection.json) en Postman Desktop. Incluye 36 solicitudes para `http://localhost:3000`.

Para probar operaciones que cambian datos, crea una base aparte con el mismo comando de instalación y otro nombre en `nombre_bd`. Actualiza `DB_NAME`, reinicia la API y crea el administrador en esa base.

1. Completa las variables locales `correoAdmin`, `claveAdmin` y `claveCliente`.
2. Registra un cliente nuevo e inicia sesión con ambas cuentas. La colección guarda los tokens y los identificadores que usan las siguientes solicitudes.
3. Sigue el orden de las carpetas, desde GENERAL hasta PEDIDOS. Borra las credenciales y los tokens antes de exportar la colección.
