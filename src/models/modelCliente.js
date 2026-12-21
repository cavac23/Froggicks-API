const pool = require('../configdb/db.js');

async function listarClientes() {
    const resultado = await pool.query ('SELECT id, nombre, apellido, cedula, correo, telefono, direccion, fecha_registro, activo, rol FROM clientes ORDER BY id ASC');
    return resultado.rows;
}

async function obtenerClientePorId(id) {
    const resultado = await pool.query ('SELECT id, nombre, apellido, cedula, correo, telefono, direccion, fecha_registro, activo, rol FROM clientes WHERE id = $1', [id]);
    return resultado.rows[0];
}

async function crearCliente(nombre, apellido, cedula, correo, telefono, direccion){
    const resultado = await pool.query(
        'INSERT INTO clientes (nombre, apellido, cedula, correo, telefono, direccion) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, nombre, apellido, cedula, correo, telefono, direccion, fecha_registro, activo, rol',
        [nombre, apellido, cedula, correo, telefono, direccion]
    );
    return resultado.rows[0];
}

async function actualizarCliente(id, nombre, apellido, cedula, correo, telefono, direccion) {
    const resultado = await pool.query(
        'UPDATE clientes SET nombre = $1, apellido = $2, cedula = $3, correo = $4, telefono = $5, direccion = $6 WHERE id = $7 RETURNING id, nombre, apellido, cedula, correo, telefono, direccion, fecha_registro, activo, rol',
        [nombre, apellido, cedula, correo, telefono, direccion, id]
    );
    return resultado.rows[0];
}

async function eliminarCliente(id) {
    const resultado = await pool.query(
        'UPDATE clientes SET activo = false WHERE id = $1 RETURNING id, nombre, apellido, cedula, correo, telefono, direccion, fecha_registro, activo, rol', 
        [id]);
    return resultado.rows[0];
}

module.exports = {
    listarClientes,
    obtenerClientePorId,
    crearCliente,
    actualizarCliente,
    eliminarCliente
}