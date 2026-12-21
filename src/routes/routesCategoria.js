const express = require('express');
const router = express.Router();
const categoriaController = require('../Controllers/controllerCategoria.js');
const verificarToken = require('../middlewares/verificarToken.js');
const soloAdmin = require('../middlewares/soloAdmin.js');

router.get('/', categoriaController.listarCategorias);
router.get('/:id', categoriaController.obtenerCategoriaPorId);

router.post('/', verificarToken, soloAdmin, categoriaController.crearCategoria);
router.put('/:id', verificarToken, soloAdmin, categoriaController.actualizarCategoria);
router.delete('/:id', verificarToken, soloAdmin, categoriaController.eliminarCategoria);

module.exports = router;



