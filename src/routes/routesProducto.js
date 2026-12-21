const express = require('express');
const router = express.Router();
const productoController = require('../Controllers/controllerProducto.js');
const verificarToken = require('../middlewares/verificarToken.js');
const soloAdmin = require('../middlewares/soloAdmin.js');

router.get('/admin', verificarToken, soloAdmin, productoController.listarProductos);
router.get('/admin/:id', verificarToken, soloAdmin, productoController.obtenerProductoPorId)

router.get('/', productoController.listarProductosActivos);
router.get('/:id', productoController.obtenerProductoActivoPorId);

router.post('/', verificarToken, soloAdmin, productoController.crearProducto);
router.put('/:id', verificarToken, soloAdmin, productoController.actualizarProducto);
router.patch('/:id/reactivar', verificarToken, soloAdmin, productoController.reactivarProducto);
router.delete('/:id', verificarToken, soloAdmin, productoController.eliminarProducto); 

module.exports = router;