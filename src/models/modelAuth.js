const pool = require('../configdb/db.js');

async function buscarPorCorreo(correo) {
    const resultado = await pool.query(
        'SELECT id, nombre, apellido, correo, password_hash, rol, activo FROM clientes WHERE correo = $1',
        [correo]);
    return resultado.rows[0];
}

async function registrarCliente(nombre, apellido, cedula, correo, telefono, direccion, password_hash) {
    const resultado = await pool.query(
        'INSERT INTO clientes (nombre, apellido, cedula, correo, telefono, direccion, password_hash) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, nombre, apellido, correo, rol',
        [nombre, apellido, cedula, correo, telefono, direccion, password_hash]);
    return resultado.rows[0];
}

module.exports = {
    buscarPorCorreo,
    registrarCliente
};