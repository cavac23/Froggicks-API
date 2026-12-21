const productoModel = require('../models/modelProducto.js');
const categoriaModel = require('../models/modelCategoria.js');
async function listarProductos(req, res) {
    try {
        const productos = await productoModel.listarProductos();
        res.status(200).json(productos);
    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al listar los productos'
        });
    }
}
async function listarProductosActivos(req, res) {
    try {
        const productos = await productoModel.listarProductosActivos();
        res.status(200).json(productos);
    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al listar los productos activos'
        });
    }
}
async function obtenerProductoActivoPorId(req, res) {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID inválido'
            });
        }
        const producto = await productoModel.obtenerProductoActivoPorId(id);
        if (!producto) {
            return res.status(404).json({
                mensaje: 'producto no encontrado'
            });
        }
        res.status(200).json(producto);
    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener el producto'
        });
    }
}
async function obtenerProductoPorId(req, res) {
    try {
        const id = Number(req.params.id);
        if (id <= 0 || !Number.isInteger(id)) {
            return res.status(400).json({
                mensaje: 'El id debe ser un número entero y positivo'
            });
        }
        const producto = await productoModel.obtenerProductoPorId(id);
        if (!producto) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }
        res.status(200).json(producto);
    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener el producto'
        });
    }
}
async function crearProducto(req, res) {
    try {
        const { nombre, descripcion, precio, stock, imagen, categoria_id } = req.body ?? {};
        if (typeof nombre !== 'string' || nombre.trim() === '') {
            return res.status(400).json({
                mensaje: 'El nombre del producto ingresado no es válido'
            });
        }
        if (nombre.trim().length > 150) {
            return res.status(400).json({
                mensaje: 'El nombre del producto no puede superar los 150 caracteres'
            });
        }
        if (descripcion != null && typeof descripcion !== 'string') {
            return res.status(400).json({
                mensaje: 'La descripción del producto debe ser una cadena de texto'
            });
        }
        if (!Number.isFinite(precio) || precio < 0.01) {
            return res.status(400).json({
                mensaje: 'El precio del producto debe ser un número positivo y válido'
            });
        }
        if (!Number.isInteger(stock) || stock < 0) {
            return res.status(400).json({
                mensaje: 'El stock del producto debe ser un número entero no negativo'
            });
        }
        if (imagen != null && typeof imagen !== 'string') {
            return res.status(400).json({
                mensaje: 'La imagen del producto debe ser una cadena de texto'
            });
        }
        if (!Number.isInteger(categoria_id) || categoria_id <= 0) {
            return res.status(400).json({
                mensaje: 'El id de la categoría debe ser un número entero y positivo'
            });
        }
        const categoriaExiste = await categoriaModel.obtenerCategoriaPorId(categoria_id);
        if (!categoriaExiste) {
            return res.status(400).json({
                mensaje: 'La categoría especificada no existe'
            });
        }
        if (categoriaExiste.categoria_padre_id === null) {
            return res.status(400).json({
                mensaje: 'El producto debe pertenecer a una subcategoría'
            });
        }
        const nuevoProducto = await productoModel.crearProducto(nombre.trim(), descripcion, precio, stock, imagen, categoria_id);
        res.status(201).json({
            mensaje: 'Producto creado exitosamente',
            producto: nuevoProducto
        });
    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al crear el producto'
        });
    }
}
async function actualizarProducto(req, res) {
    try {
        const id = Number(req.params.id);
        const { nombre, descripcion, precio, stock, imagen, categoria_id } = req.body ?? {};
        if (id <= 0 || !Number.isInteger(id)) {
            return res.status(400).json({
                mensaje: 'El id debe ser un número entero y positivo'
            });
        }
        const productoExistente = await productoModel.obtenerProductoPorId(id);
        if (!productoExistente) {
            return res.status(404).json({
                mensaje: 'El producto no existe'
            });
        }
        if (typeof nombre !== 'string' || nombre.trim() === '') {
            return res.status(400).json({
                mensaje: 'El nombre del producto ingresado no es válido'
            });
        }
        if (nombre.trim().length > 150) {
            return res.status(400).json({
                mensaje: 'El nombre del producto no puede superar los 150 caracteres'
            });
        }
        if (descripcion != null && typeof descripcion !== 'string') {
            return res.status(400).json({
                mensaje: 'La descripción del producto debe ser una cadena de texto'
            });
        }
        if (!Number.isFinite(precio) || precio < 0.01) {
            return res.status(400).json({
                mensaje: 'El precio del producto debe ser un número positivo y válido'
            });
        }
        if (!Number.isInteger(stock) || stock < 0) {
            return res.status(400).json({
                mensaje: 'El stock del producto debe ser un número entero no negativo'
            });
        }
        if (imagen != null && typeof imagen !== 'string') {
            return res.status(400).json({
                mensaje: 'La imagen del producto debe ser una cadena de texto'
            });
        }
        if (!Number.isInteger(categoria_id) || categoria_id <= 0) {
            return res.status(400).json({
                mensaje: 'El id de la categoría debe ser un número entero y positivo'
            });
        }
        const categoriaExiste = await categoriaModel.obtenerCategoriaPorId(categoria_id);
        if (!categoriaExiste) {
            return res.status(400).json({
                mensaje: 'La categoría especificada no existe'
            });
        }
        if (categoriaExiste.categoria_padre_id === null) {
            return res.status(400).json({
                mensaje: 'El producto debe pertenecer a una subcategoría'
            });
        }
        const productoActualizado = await productoModel.actualizarProducto(id, nombre.trim(), descripcion, precio, stock, imagen, categoria_id);
        if (!productoActualizado) {
            return res.status(404).json({
                mensaje: 'El producto no existe'
            });
        }
        res.status(200).json({
            mensaje: 'Producto actualizado exitosamente',
            producto: productoActualizado
        });
    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al actualizar el producto'
        });
    }
}
async function eliminarProducto(req, res) {
    try {
        const id = Number(req.params.id);
        if (id <= 0 || !Number.isInteger(id)) {
            return res.status(400).json({
                mensaje: 'El id debe ser un número entero y positivo'
            });
        }
        const productoExistente = await productoModel.obtenerProductoPorId(id);
        if (!productoExistente) {
            return res.status(404).json({
                mensaje: 'El producto no existe'
            });
        }
        if (!productoExistente.activo) {
            return res.status(400).json({
                mensaje: 'El producto ya se encuentra inactivo'
            });
        }
        const productoEliminado = await productoModel.eliminarProducto(id);
        if (!productoEliminado) {
            return res.status(404).json({
                mensaje: 'El producto no existe'
            });
        }
        res.status(204).end();
    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al eliminar el producto'
        });
    }
}
async function reactivarProducto(req, res) {
    try {
        const id = Number(req.params.id);
        if (id <= 0 || !Number.isInteger(id)) {
            return res.status(400).json({
                mensaje: 'El id debe ser un número entero y positivo'
            });
        }
        const productoExistente = await productoModel.obtenerProductoPorId(id);
        if (!productoExistente) {
            return res.status(404).json({
                mensaje: 'El producto no existe'
            });
        }
        if (productoExistente.activo) {
            return res.status(400).json({
                mensaje: 'El producto ya se encuentra activo'
            });
        }
        const productoReactivado = await productoModel.reactivarProducto(id);
        if (!productoReactivado) {
            return res.status(404).json({
                mensaje: 'El producto no existe'
            });
        }
        res.status(200).json({
            mensaje: 'Producto reactivado exitosamente',
            producto: productoReactivado
        });
    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al reactivar el producto'
        });
    }
}
module.exports = {
    listarProductos,
    listarProductosActivos,
    obtenerProductoActivoPorId,
    obtenerProductoPorId,
    crearProducto,
    actualizarProducto,
    eliminarProducto,
    reactivarProducto
};