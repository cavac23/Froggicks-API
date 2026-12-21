const clienteModel = require('../models/modelCliente.js');

async function listarClientes(req, res) {
    try {
        const clientes = await clienteModel.listarClientes();
        res.status(200).json(clientes);
    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al listar los clientes'
        });
    }
}

async function obtenerClientePorId(req, res) {
    try {
        const id = Number(req.params.id);

        if (id <= 0 || !Number.isInteger(id)) {
            return res.status(400).json({
                mensaje: 'El id debe ser un número entero y positivo'
            });
        }

        const cliente = await clienteModel.obtenerClientePorId(id);

        if (!cliente) {
            return res.status(404).json({
                mensaje: 'Cliente no encontrado'
            });
        }

        res.status(200).json(cliente);

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener el cliente'
        });
    }
}

async function crearCliente(req, res) {
    try {
        const { nombre, apellido, cedula, correo, telefono, direccion } = req.body ?? {};

        if (typeof nombre !== 'string' || nombre.trim() === '') {
            return res.status(400).json({
                mensaje: 'El nombre del cliente ingresado no es válido'
            });
        }

        if (nombre.trim().length > 100) {
            return res.status(400).json({
                mensaje: 'El nombre del cliente no puede superar los 100 caracteres'
            });
        }

        if (typeof apellido !== 'string' || apellido.trim() === '') {
            return res.status(400).json({
                mensaje: 'El apellido del cliente ingresado no es válido'
            });
        }

        if (apellido.trim().length > 100) {
            return res.status(400).json({
                mensaje: 'El apellido del cliente no puede superar los 100 caracteres'
            });
        }

        if (typeof cedula !== 'string' || !/^\d{10}$/.test(cedula.trim())) {
            return res.status(400).json({
                mensaje: 'La cédula debe contener exactamente 10 dígitos'
            });
        }

        if (typeof correo !== 'string' || correo.trim() === '') {
            return res.status(400).json({
                mensaje: 'El correo del cliente ingresado no es válido'
            });
        }

        if (correo.trim().length > 150) {
            return res.status(400).json({
                mensaje: 'El correo del cliente no puede superar los 150 caracteres'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
            return res.status(400).json({
                mensaje: 'El formato del correo electrónico no es válido'
            });
        }

        if (typeof telefono !== 'string' || !/^09\d{8}$/.test(telefono.trim())) {
            return res.status(400).json({
                mensaje: 'El teléfono debe contener 10 dígitos y comenzar con 09'
            });
        }

        if (typeof direccion !== 'string' || direccion.trim() === '') {
            return res.status(400).json({
                mensaje: 'La dirección del cliente ingresada no es válida'
            });
        }

        if (direccion.trim().length > 200) {
            return res.status(400).json({
                mensaje: 'La dirección del cliente no puede superar los 200 caracteres'
            });
        }

        const clienteCreado = await clienteModel.crearCliente(nombre.trim(), apellido.trim(), cedula.trim(), correo.trim(), telefono.trim(), direccion.trim());

        res.status(201).json({
            mensaje: 'Cliente creado exitosamente',
            cliente: clienteCreado
        });

    } catch (error) {

        if (error.code === '23505') {
            return res.status(400).json({
                mensaje: 'El correo electrónico o la cédula ya están registrados'
            });
        }

        res.status(500).json({
            mensaje: 'Error al crear el cliente'
        });

    }
}

async function actualizarCliente(req, res) {
    try {
        const id = Number(req.params.id);
        const { nombre, apellido, cedula, correo, telefono, direccion } = req.body ?? {};

        if (id <= 0 || !Number.isInteger(id)) {
            return res.status(400).json({
                mensaje: 'El id debe ser un número entero y positivo'
            });
        }

        const clienteExistente = await clienteModel.obtenerClientePorId(id);

        if (!clienteExistente) {
            return res.status(404).json({
                mensaje: 'El cliente no fue encontrado'
            });
        }

        if (typeof nombre !== 'string' || nombre.trim() === '') {
            return res.status(400).json({
                mensaje: 'El nombre del cliente ingresado no es válido'
            });
        }

        if (nombre.trim().length > 100) {
            return res.status(400).json({
                mensaje: 'El nombre del cliente no puede superar los 100 caracteres'
            });
        }

        if (typeof apellido !== 'string' || apellido.trim() === '') {
            return res.status(400).json({
                mensaje: 'El apellido del cliente ingresado no es válido'
            });
        }

        if (apellido.trim().length > 100) {
            return res.status(400).json({
                mensaje: 'El apellido del cliente no puede superar los 100 caracteres'
            });
        }

        if (typeof cedula !== 'string' || !/^\d{10}$/.test(cedula.trim())) {
            return res.status(400).json({
                mensaje: 'La cédula debe contener exactamente 10 dígitos'
            });
        }

        if (typeof correo !== 'string' || correo.trim() === '') {
            return res.status(400).json({
                mensaje: 'El correo del cliente ingresado no es válido'
            });
        }

        if (correo.trim().length > 150) {
            return res.status(400).json({
                mensaje: 'El correo del cliente no puede superar los 150 caracteres'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
            return res.status(400).json({
                mensaje: 'El formato del correo electrónico no es válido'
            });
        }

        if (typeof telefono !== 'string' || !/^09\d{8}$/.test(telefono.trim())) {
            return res.status(400).json({
                mensaje: 'El teléfono debe contener 10 dígitos y comenzar con 09'
            });
        }

        if (typeof direccion !== 'string' || direccion.trim() === '') {
            return res.status(400).json({
                mensaje: 'La dirección del cliente ingresada no es válida'
            });
        }

        if (direccion.trim().length > 200) {
            return res.status(400).json({
                mensaje: 'La dirección del cliente no puede superar los 200 caracteres'
            });
        }

        const clienteActualizado = await clienteModel.actualizarCliente(id, nombre.trim(), apellido.trim(), cedula.trim(), correo.trim(), telefono.trim(), direccion.trim());

        if (!clienteActualizado) {
            return res.status(404).json({
                mensaje: 'El cliente no existe'
            });
        }

        res.status(200).json({
            mensaje: 'Cliente actualizado exitosamente',
            cliente: clienteActualizado
        });

    } catch (error) {

        if (error.code === '23505') {
            return res.status(400).json({
                mensaje: 'El correo electrónico o la cédula ya están registrados'
            });
        }

        res.status(500).json({
            mensaje: 'Error al actualizar el cliente'
        });
    }
}

async function eliminarCliente(req, res) {
    try {
        const id = Number(req.params.id);

        if (id <= 0 || !Number.isInteger(id)) {
            return res.status(400).json({
                mensaje: 'El id debe ser un número entero y positivo'
            });
        }

        const clienteExistente = await clienteModel.obtenerClientePorId(id);

        if (!clienteExistente) {
            return res.status(404).json({
                mensaje: 'El cliente no fue encontrado'
            });
        }

        if (!clienteExistente.activo) {
            return res.status(400).json({
                mensaje: 'El cliente ya ha sido eliminado previamente'
            });
        }

        const clienteEliminado = await clienteModel.eliminarCliente(id);

        if (!clienteEliminado) {
            return res.status(404).json({
                mensaje: 'El cliente no fue encontrado'
            });
        }

        res.status(204).end();

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al eliminar el cliente'
        });
    }
}

module.exports = {
    listarClientes,
    obtenerClientePorId,
    crearCliente,
    actualizarCliente,
    eliminarCliente
}