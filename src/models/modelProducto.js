const pool = require('../configdb/db.js');

async function listarProductos() {
    const resultado = await pool.query('SELECT * FROM productos ORDER BY id ASC');
    return resultado.rows;
}

async function listarProductosActivos() {
    const resultado = await pool.query('SELECT * FROM productos WHERE activo = true ORDER BY id ASC');
    return resultado.rows;
}

async function obtenerProductoActivoPorId(id) {
    const resultado = await pool.query('SELECT * FROM productos WHERE id = $1 AND activo = true', [id]);
    return resultado.rows[0];
}

async function obtenerProductoPorId(id) {
    const resultado = await pool.query('SELECT * FROM productos WHERE id = $1', [id]);
    return resultado.rows[0];
}

async function crearProducto(nombre, descripcion, precio, stock, imagen, categoria_id) {
    const resultado = await pool.query(
        'INSERT INTO productos (nombre, descripcion, precio, stock, imagen, categoria_id) VALUES($1, $2, $3, $4, $5, $6) RETURNING *',
        [nombre, descripcion, precio, stock, imagen, categoria_id]);
    return resultado.rows[0];
}

async function actualizarProducto(id, nombre, descripcion, precio, stock, imagen, categoria_id) {
    const resultado = await pool.query(
        'UPDATE productos SET nombre = $1, descripcion = $2, precio = $3, stock = $4, imagen = $5, categoria_id = $6 WHERE id = $7 RETURNING *',
        [nombre, descripcion, precio, stock, imagen, categoria_id, id]);
    return resultado.rows[0];
}

async function eliminarProducto(id) {
    const resultado = await pool.query(
        'UPDATE productos SET activo = false WHERE id = $1 RETURNING *', [id]);
    return resultado.rows[0];
}

async function reactivarProducto(id) {
    const resultado = await pool.query(
        'UPDATE productos SET activo = true WHERE id = $1 RETURNING *', [id]);
    return resultado.rows[0];
}

module.exports = {
    listarProductos,
    listarProductosActivos,
    obtenerProductoActivoPorId,
    obtenerProductoPorId,
    crearProducto,
    actualizarProducto,
    eliminarProducto,
    reactivarProducto
};