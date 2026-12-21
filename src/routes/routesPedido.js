const express = require('express');
const router = express.Router();
const pedidoController = require('../Controllers/controllerPedido.js');
const verificarToken = require('../middlewares/verificarToken.js');
const soloAdmin = require('../middlewares/soloAdmin.js');

router.get('/', verificarToken, pedidoController.listarPedidos);
router.get('/:id', verificarToken, pedidoController.obtenerPedidoPorId);
router.post('/', verificarToken, pedidoController.crearPedido);
router.put('/:id/estado', verificarToken, soloAdmin, pedidoController.actualizarEstadoPedido);

module.exports = router;