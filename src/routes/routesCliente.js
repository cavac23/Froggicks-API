const express = require('express');
const router = express.Router();
const clienteController = require('../Controllers/controllerCliente.js');
const verificarToken = require('../middlewares/verificarToken.js');
const soloAdmin = require('../middlewares/soloAdmin.js');

router.get('/', verificarToken, soloAdmin, clienteController.listarClientes);
router.get('/:id', verificarToken, soloAdmin, clienteController.obtenerClientePorId);
router.post('/', verificarToken, soloAdmin, clienteController.crearCliente);
router.put('/:id', verificarToken, soloAdmin, clienteController.actualizarCliente);
router.delete('/:id', verificarToken, soloAdmin, clienteController.eliminarCliente);

module.exports = router;