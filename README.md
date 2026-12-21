# Froggicks Ecuador · API

La API gestiona el catálogo, las cuentas y los pedidos de Froggicks Ecuador, un emprendimiento de artesanías, amigurumis y materiales para manualidades. Usa Node.js, Express, PostgreSQL y el controlador `pg`. Los modelos, controladores y rutas están en `src`.

El catálogo público muestra productos activos. Los clientes pueden registrarse, iniciar sesión y consultar sus propios pedidos. La administración gestiona categorías, subcategorías, productos, existencias y estados de los pedidos. Al confirmar una compra, la API registra el detalle y descuenta el stock en una transacción.

## Requisitos

- Node.js 24.22.1 fue la versión utilizada en las pruebas. El proyecto declara pnpm 12.23.0.
- PostgreSQL con el cliente `psql`. La reconstrucción se verificó con PostgreSQL 18.6.
- Una cuenta local de PostgreSQL con permiso para crear bases de datos durante la instalación.

Ejecuta los comandos desde `Froggicks-API` en PowerShell. Para instalar las dependencias, usa `pnpm install`.

## Crear la base de datos

Inicia PostgreSQL y comprueba que `psql --version` funciona. Si el comando no está en la ruta del sistema, usa el ejecutable de la carpeta `bin` de PostgreSQL.

**Usa un nombre nuevo.** Si ya tienes una base con el catálogo y los pedidos, conserva esa base y pasa a la configuración del entorno. El script sirve para una instalación nueva. No borra ni actualiza una base existente.

```powershell
psql -X -h localhost -p 5432 -U postgres -d postgres -v nombre_bd=froggicks_db -f .\db\froggicks.sql
```

Sustituye `postgres` después de `-U` si usas otro usuario. Introduce la contraseña cuando la solicite el cliente. El script utiliza instrucciones de `psql`, incluida la reconexión a la base recién creada. Ejecútalo con ese cliente, fuera de una transacción previa. Si el nombre ya existe, la creación falla y la ejecución se detiene.

El script crea las tablas `categorias`, `productos`, `clientes`, `pedidos` y `detalle_pedido`. Carga 24 categorías y subcategorías y 29 productos. Las imágenes se sirven desde `public/imagenes` del frontend. Los productos 10 y 12 carecen de foto propia. Las cuentas y los pedidos empiezan vacíos.

## Configurar y ejecutar

Si todavía no tienes un archivo `.env`, crea una copia de la plantilla local.

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Completa el archivo con los valores de tu instalación.

| Variable | Valor |
| --- | --- |
| PORT | 3000 |
| DB_HOST | localhost |
| DB_PORT | 5432 |
| DB_USER | Usuario autorizado para trabajar con las tablas y secuencias |
| DB_PASSWORD | Contraseña local de ese usuario |
| DB_NAME | froggicks_db o el nombre que elegiste al crear la base |
| JWT_SECRET | Clave aleatoria privada, diferente de la contraseña de PostgreSQL |
| JWT_EXPIRES_IN | 2h |

Para una instalación nueva, puedes generar la clave de firma con este comando y copiar el resultado únicamente a tu archivo local.

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

No publiques `.env`, respaldos, claves ni tokens. Conserva los valores de una instalación que ya funciona.

Ejecuta `pnpm start` para iniciar la API o `pnpm dev` para trabajar con reinicio automático. Abre [el servidor](http://localhost:3000/) y comprueba el mensaje de bienvenida. La consulta [productos](http://localhost:3000/productos) devuelve el catálogo activo.

En otra terminal, entra en la carpeta hermana `froggicks-web`. Ejecuta `pnpm install` en la primera instalación y después `pnpm start`. Abre [la tienda](http://localhost:4200/).

## Crear el primer administrador

1. En la instalación nueva, registra tu propia cuenta desde [Crear una cuenta](http://localhost:4200/registro). Usa una contraseña única. La API guarda su hash con bcrypt y asigna el rol de cliente.
2. Conéctate a la base correcta con una cuenta autorizada de PostgreSQL. En pgAdmin o en `psql`, consulta la cuenta por el correo registrado en minúsculas. Sustituye el correo de ejemplo.

```sql
SELECT current_database();
SELECT id, correo, rol, activo
FROM clientes
WHERE correo = 'elena.paredes@example.com';
```

3. Verifica que hay una sola fila y que te pertenece. Sustituye el ID y el correo del ejemplo por los que acabas de comprobar. Ejecuta la actualización solo en la instalación nueva.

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

4. Comprueba que se devolvió una sola fila con el rol `admin`. Si no aparece, revisa la base y los datos de la cuenta. Cierra la sesión de la tienda y vuelve a entrar para acceder a los paneles.

## Colección FROGGICKS

Importa en Postman Desktop el archivo [FROGGICKS.postman_collection.json](postman/FROGGICKS.postman_collection.json). Si ya tienes la colección, usa la existente para evitar duplicados. Contiene 36 solicitudes con direcciones completas que empiezan por `http://localhost:3000`.

Para ejecutar altas, cambios y bajas, inicia la API con `DB_NAME` apuntando a una base aislada. Puedes crearla con el mismo comando de instalación usando un nombre libre en `-v nombre_bd=...`. Crea el administrador en esa base y verifica el destino antes de continuar. Si cambias la configuración local, reinicia la API.

Completa localmente `correoAdmin`, `claveAdmin` y `claveCliente`. Usa una cuenta nueva para registrar al cliente y ejecuta ambas solicitudes de inicio de sesión. Los scripts de Postman guardan los tokens y los identificadores que necesitan las demás solicitudes. Sigue el orden de las carpetas desde GENERAL hasta PEDIDOS. Los rechazos previstos también tienen una comprobación HTTP.

Trabaja en modo local y borra los valores sensibles antes de compartir o exportar. Comparte únicamente el JSON revisado. Las peticiones YAML antiguas contienen datos de cuenta.
