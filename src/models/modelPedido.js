const pool = require('../configdb/db.js');

async function listarPedidos() {
    const resultado = await pool.query('SELECT * FROM pedidos ORDER BY id DESC');
    return resultado.rows;
}

async function listarPedidosDeCliente(cliente_id) {
    const resultado = await pool.query(
        'SELECT * FROM pedidos WHERE cliente_id = $1 ORDER BY id DESC', 
        [cliente_id]);
    return resultado.rows;
}

async function actualizarEstadoPedido(id, estado) {
    const resultado = await pool.query('UPDATE pedidos SET estado = $1 WHERE id = $2 RETURNING *', [estado, id]);
    return resultado.rows[0];
}

async function obtenerPedidoPorId(id) {
    const resultado = await pool.query('SELECT * FROM pedidos WHERE id = $1', [id]);
    return resultado.rows[0];
}

async function obtenerDetalle(pedido_id) {
    const resultado = await pool.query(
        'SELECT d.producto_id, p.nombre AS producto, d.cantidad, d.precio_unitario, d.subtotal FROM detalle_pedido d JOIN productos p ON p.id = d.producto_id WHERE d.pedido_id = $1 ORDER BY d.id',
        [pedido_id]);
    return resultado.rows;
}

async function _crearCabecera(client, cliente_id) {
    const resultado = await client.query(
        'INSERT INTO pedidos (cliente_id) VALUES ($1) RETURNING *',
        [cliente_id]);
    return resultado.rows[0];
}

async function _agregarDetalle(client, pedido_id, producto_id, cantidad) {
    const resultadoStock = await client.query(
        'UPDATE productos SET stock = stock - $2 WHERE id = $1 AND activo = true AND stock >= $2 RETURNING nombre, precio, stock',
        [producto_id, cantidad]);

    if (!resultadoStock.rows[0]) {
        const error = new Error('Producto no disponible o stock insuficiente');
        error.status = 409;
        throw error;
    }

    const resultadoDetalle = await client.query(
        'INSERT INTO detalle_pedido (pedido_id, producto_id, cantidad, precio_unitario) VALUES ($1, $2, $3, $4) RETURNING *',
        [pedido_id, producto_id, cantidad, resultadoStock.rows[0].precio]);

    return resultadoDetalle.rows[0];
}

async function _actualizarTotal(client, pedido_id) {
    const resultado = await client.query(
        'UPDATE pedidos SET total = (SELECT COALESCE(SUM(subtotal), 0) FROM detalle_pedido WHERE pedido_id = $1) WHERE id = $1 RETURNING *',
        [pedido_id]);
    return resultado.rows[0];
}

async function crearPedidoCompleto(cliente_id, items) {
    const client = await pool.connect();
    try {

        await client.query('BEGIN');
        const pedido = await _crearCabecera(client, cliente_id);
        for (const item of items) {
            await _agregarDetalle(client, pedido.id, item.producto_id, item.cantidad);
        }

        const pedidoFinal = await _actualizarTotal(client, pedido.id);
        const resultadoDetalle = await client.query(
            'SELECT d.producto_id, p.nombre AS producto, d.cantidad, d.precio_unitario, d.subtotal FROM detalle_pedido d JOIN productos p ON p.id = d.producto_id WHERE d.pedido_id = $1 ORDER BY d.id',
            [pedido.id]);

        const detalle = resultadoDetalle.rows;

        await client.query('COMMIT');

        return { ...pedidoFinal, detalle };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}

module.exports = {
    listarPedidos,
    listarPedidosDeCliente,
    actualizarEstadoPedido,
    obtenerPedidoPorId,
    obtenerDetalle,
    crearPedidoCompleto
};