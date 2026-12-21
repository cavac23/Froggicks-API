const pool = require('../configdb/db.js');

async function listarCategorias() {
    const resultado = await pool.query('SELECT * FROM categorias ORDER BY id ASC');
    return resultado.rows;
}

async function obtenerCategoriaPorId(id) {
    const resultado = await pool.query('SELECT * FROM categorias WHERE id = $1', [id]);
    return resultado.rows[0];
}

async function crearCategoria(nombre, descripcion, categoria_padre_id) {
    const resultado = await pool.query(
        'INSERT INTO categorias (nombre, descripcion, categoria_padre_id) VALUES($1, $2, $3) RETURNING *',
        [nombre, descripcion, categoria_padre_id]);
    return resultado.rows[0];
}

async function actualizarCategoria(id, nombre, descripcion, categoria_padre_id) {
    const resultado = await pool.query(
        'UPDATE categorias SET nombre = $1, descripcion = $2, categoria_padre_id = $3 WHERE id = $4 RETURNING *',
        [nombre, descripcion, categoria_padre_id, id]);
    return resultado.rows[0];
}

async function eliminarCategoria(id) {
    const resultado = await pool.query(
        'DELETE FROM categorias WHERE id = $1 RETURNING *', [id]
    );
    return resultado.rows[0]; 

}

async function tieneSubcategorias(id) {
    const resultado = await pool.query(
        'SELECT * FROM categorias WHERE categoria_padre_id = $1', [id]
    );
    return resultado.rows.length > 0;
}

async function tieneProductos(id) {
    const resultado = await pool.query(
        'SELECT * FROM productos WHERE categoria_id = $1', [id]
    );
    return resultado.rows.length > 0;
} 

module.exports = {
    listarCategorias,
    obtenerCategoriaPorId,
    crearCategoria,
    actualizarCategoria,
    eliminarCategoria,
    tieneSubcategorias,
    tieneProductos
};