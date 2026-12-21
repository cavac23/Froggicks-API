const pedidoModel = require('../models/modelPedido.js');
const clienteModel = require('../models/modelCliente.js');

async function listarPedidos(req, res) {
    try {
        let pedidos;

        if (req.usuario.rol === 'admin') {
            pedidos = await pedidoModel.listarPedidos();
        } else {
            pedidos = await pedidoModel.listarPedidosDeCliente(req.usuario.id);
        }

        res.status(200).json(pedidos);

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al listar los pedidos'
        });
    }
}

async function obtenerPedidoPorId(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID inválido'
            });
        }

        const pedido = await pedidoModel.obtenerPedidoPorId(id);

        if (!pedido) {
            return res.status(404).json({
                mensaje: 'Pedido no encontrado'
            });
        }

        if (req.usuario.rol !== 'admin' && pedido.cliente_id !== req.usuario.id) {
            return res.status(403).json({
                mensaje: 'No tiene permiso para consultar este pedido'
            });
        }

        const detalle = await pedidoModel.obtenerDetalle(id);

        res.status(200).json({
            ...pedido,
            detalle
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener el pedido'
        });
    }
}

async function crearPedido(req, res) {
    try {
        if (req.usuario.rol !== 'cliente') {
            return res.status(403).json({
                mensaje: 'Solo los clientes pueden realizar pedidos'
            });
        }

        const cliente_id = req.usuario.id;
        const { items } = req.body ?? {};

        if (!Number.isInteger(cliente_id) || cliente_id <= 0) {
            return res.status(400).json({
                mensaje: 'ID del cliente inválido'
            });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                mensaje: 'El pedido debe contener al menos un producto'
            });
        }

        const cliente = await clienteModel.obtenerClientePorId(cliente_id);

        if (!cliente) {
            return res.status(404).json({
                mensaje: 'Cliente no encontrado'
            });
        }

        if (!cliente.activo) {
            return res.status(400).json({
                mensaje: 'El cliente no se encuentra activo'
            });
        }

        for (const item of items) {
            if (!item || !Number.isInteger(item.producto_id) || item.producto_id <= 0) {
                return res.status(400).json({
                    mensaje: 'ID del producto inválido'
                });
            }

            if (!Number.isInteger(item.cantidad) || item.cantidad <= 0) {
                return res.status(400).json({
                    mensaje: 'La cantidad debe ser un número entero positivo'
                });
            }
        }

        const pedido = await pedidoModel.crearPedidoCompleto(cliente_id, items);

        res.status(201).json({
            mensaje: 'Pedido creado exitosamente',
            pedido
        });

    } catch (error) {
        if (error.status === 409) {
            return res.status(409).json({
                mensaje: error.message
            });
        }

        res.status(500).json({
            mensaje: 'Error al crear el pedido'
        });
    }
}

async function actualizarEstadoPedido(req, res) {
    try {
        const id = Number(req.params.id);
        const { estado } = req.body ?? {};

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID inválido'
            });
        }

        const estadosValidos = ['pendiente', 'enviado', 'entregado'];

        if (!estadosValidos.includes(estado)) {
            return res.status(400).json({
                mensaje: 'Estado del pedido inválido'
            });
        }

        const pedido = await pedidoModel.actualizarEstadoPedido(id, estado);

        if (!pedido) {
            return res.status(404).json({
                mensaje: 'Pedido no encontrado'
            });
        }

        res.status(200).json({
            mensaje: 'Estado del pedido actualizado exitosamente',
            pedido
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al actualizar el estado del pedido'
        });
    }
}

module.exports = {
    listarPedidos,
    obtenerPedidoPorId,
    crearPedido,
    actualizarEstadoPedido
};