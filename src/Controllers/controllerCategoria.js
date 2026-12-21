const categoriaModel = require('../models/modelCategoria.js');

async function listarCategorias(req, res) {
    try {
        const categorias = await categoriaModel.listarCategorias();
        res.status(200).json(categorias);

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al listar las categorias'
        });
    }
}

async function obtenerCategoriaPorId(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID inválido'
            });
        }

        const categoria = await categoriaModel.obtenerCategoriaPorId(id);

        if (!categoria) {
            return res.status(404).json({
                mensaje: 'Categoría no encontrada'
            });
        }

        res.status(200).json(categoria);

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener la categoría'
        });
    }
}

async function crearCategoria(req, res) {
    try {
        const { nombre, descripcion, categoria_padre_id } = req.body ?? {};

        if (typeof nombre !== 'string' || nombre.trim() === '') {
            return res.status(400).json({
                mensaje: 'El nombre de la categoría ingresado no es válido'
            });
        }

        if (nombre.trim().length > 100) {
            return res.status(400).json({
                mensaje: 'El nombre de la categoría no puede superar los 100 caracteres'
            });
        }

        if (descripcion != null && typeof descripcion !== 'string') {
            return res.status(400).json({
                mensaje: 'La descripción de la categoria debe ser una cadena de texto'
            });
        }

        if (categoria_padre_id != null) {
            if (!Number.isInteger(categoria_padre_id)) {
                return res.status(400).json({
                    mensaje: 'El id de la categoría padre debe ser un número entero'
                });
            }

            if (categoria_padre_id <= 0) {
                return res.status(400).json({
                    mensaje: 'El id de la categoría padre de ser un número positivo'
                });
            }

            const categoriaPadre = await categoriaModel.obtenerCategoriaPorId(categoria_padre_id)

            if (!categoriaPadre) {
                return res.status(400).json({
                    mensaje: 'La categoría padre no existe'
                });
            }

            if (categoriaPadre.categoria_padre_id != null) {
                return res.status(400).json({
                    mensaje: 'Una subcategoría no puede ser una categoría principal'
                });
            }
        }

        const nuevaCategoria = await categoriaModel.crearCategoria(nombre.trim(), descripcion, categoria_padre_id)

        res.status(201).json({
            mensaje: 'Categoría creada exitosamente',
            categoria: nuevaCategoria
        });

    } catch (error) {

        if (error.code === '23505') {
            return res.status(400).json({
                mensaje: 'Ya existe una categoría registrada con ese nombre'
            });
        }

        res.status(500).json({
            mensaje: 'Error al crear la categoría'
        });
    }
}

async function actualizarCategoria(req, res) {
    try {
        const id = Number(req.params.id);
        const { nombre, descripcion, categoria_padre_id } = req.body ?? {};

        if (!Number.isInteger(id)) {
            return res.status(400).json({
                mensaje: 'El id debe ser un número entero'
            });
        }

        if (id <= 0) {
            return res.status(400).json({
                mensaje: 'El id debe ser mayor a 0'
            });
        }

        const categoriaExistente = await categoriaModel.obtenerCategoriaPorId(id);

        if (!categoriaExistente) {
            return res.status(404).json({
                mensaje: 'La categoria que desea actualizar no existe'
            });

        }

        if (typeof nombre !== 'string' || nombre.trim() === '') {
            return res.status(400).json({
                mensaje: 'El nombre de la categoría ingreso no es válido'
            });
        }

        if (nombre.trim().length > 100) {
            return res.status(400).json({
                mensaje: 'El nombre de la categoría no puede superar los 100 caracteres'
            });
        }

        if (descripcion != null && typeof descripcion !== 'string') {
            return res.status(400).json({
                mensaje: 'La descripción de la categoria debe ser una cadena de texto'
            });
        }

        if (categoria_padre_id != null) {
            if (!Number.isInteger(categoria_padre_id)) {
                return res.status(400).json({
                    mensaje: 'El id de la categoría padre debe ser un número entero'
                });
            }

            if (categoria_padre_id <= 0) {
                return res.status(400).json({
                    mensaje: 'El id de la categoría padre de ser un número positivo'
                });
            }

            if (id === categoria_padre_id) {
                return res.status(400).json({
                    mensaje: 'Una categoría no puede ser su propio padre'
                });
            }

            const categoriaPadre = await categoriaModel.obtenerCategoriaPorId(categoria_padre_id)

            if (!categoriaPadre) {
                return res.status(400).json({
                    mensaje: 'La categoría padre no existe'
                });
            }

            if (categoriaPadre.categoria_padre_id != null) {
                return res.status(400).json({
                    mensaje: 'Una subcategoría no puede ser una categoría principal'
                });
            }

            const tieneSubcategorias = await categoriaModel.tieneSubcategorias(id)

            if (tieneSubcategorias) {
                return res.status(400).json({
                    mensaje: 'Una categoría que contiene subcategorías no puede convertirse en una subcategoría'
                });
            }
        }

        if (categoria_padre_id == null) {
            const tieneProductos = await categoriaModel.tieneProductos(id);
            if (tieneProductos) {
                return res.status(400).json({
                    mensaje: 'Una subcategoría que tiene productos asociados no puede convertirse en una categoría principal'
                });
            }
        }

        const categoriaActualizada = await categoriaModel.actualizarCategoria(id, nombre.trim(), descripcion, categoria_padre_id);
        res.status(200).json({
            mensaje: 'Categoría actualizada exitosamente',
            categoria: categoriaActualizada
        });

    } catch (error) {

        if (error.code === '23505') {
            return res.status(400).json({
                mensaje: 'Ya existe una categoría registrada con ese nombre'
            });
        }
        res.status(500).json({
            mensaje: 'Error al actualizar la categoría'
        });
    }
}

async function eliminarCategoria(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id)) {
            return res.status(400).json({
                mensaje: 'El id debe ser un número entero'
            });
        }

        if (id <= 0) {
            return res.status(400).json({
                mensaje: 'El id debe ser mayor a 0'
            });
        }

        const categoriaExistente = await categoriaModel.obtenerCategoriaPorId(id);

        if (!categoriaExistente) {
            return res.status(404).json({
                mensaje: 'La categoría que desea eliminar no existe'
            });
        }

        const tieneSubcategorias = await categoriaModel.tieneSubcategorias(id);

        if (tieneSubcategorias) {
            return res.status(400).json({
                mensaje: 'No se puede eliminar una categoría que contiene subcategorías'
            });
        }

        const tieneProductos = await categoriaModel.tieneProductos(id);

        if (tieneProductos) {
            return res.status(400).json({
                mensaje: 'No se puede eliminar una categoría que tiene productos asociados'
            });
        }

        const categoriaEliminada = await categoriaModel.eliminarCategoria(id);

        if (!categoriaEliminada) {
            return res.status(404).json({
                mensaje: 'La categoría que desea eliminar no existe'
            });
        }

        res.status(204).end();


    } catch (error) {

        if (error.code === '23503') {
            return res.status(400).json({
                mensaje: 'No se puede eliminar la categoría porque tiene registros asociados'
            });
        }

        res.status(500).json({
            mensaje: 'Error al eliminar la categoría'
        });
    }
}

module.exports = {
    listarCategorias,
    obtenerCategoriaPorId,
    crearCategoria,
    actualizarCategoria,
    eliminarCategoria
};