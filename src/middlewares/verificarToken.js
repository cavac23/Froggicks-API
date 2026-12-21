const jwt = require('jsonwebtoken');
const clienteModel = require('../models/modelCliente.js');

async function verificarToken(req, res, next) {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
        return res.status(401).json({
            mensaje: 'Token no proporcionado'
        });
    }

    const token = authorization.split(' ')[1];

    let datos;

    try {
        datos = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ['HS256']
        });
    } catch (error) {
        return res.status(401).json({
            mensaje: 'Token inválido o expirado'
        });
    }

    try {
        const cliente = await clienteModel.obtenerClientePorId(datos.id);

        if (!cliente || !cliente.activo) {
            return res.status(401).json({
                mensaje: 'Usuario no disponible'
            });
        }

        req.usuario = {
            id: cliente.id,
            rol: cliente.rol
        };

        next();

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al verificar el usuario'
        });
    }
}

module.exports = verificarToken;