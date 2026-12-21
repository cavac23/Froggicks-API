const authModel = require('../models/modelAuth.js');
const bcrypt = require('bcryptjs');
const { json } = require('express');
const jwt = require('jsonwebtoken');

async function registrar(req, res) {
    try {
        const { nombre, apellido, cedula, correo, telefono, direccion, password } = req.body ?? [];

        if (typeof nombre !== 'string' || !nombre.trim() || nombre.trim().length > 100) {
            return res.status(400).json({
                mensaje: 'Nombre inválido'
            });
        }

        if (typeof apellido !== 'string' || !apellido.trim() || apellido.trim().length > 100) {
            return res.status(400).json({
                mensaje: 'Apellido inválido'
            });
        }

        if (typeof cedula !== 'string' || !/^\d{10}$/.test(cedula)) {
            return res.status(400).json({
                mensaje: 'Cédula inválida'
            });
        }

        if (typeof correo !== 'string' || correo.trim().length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
            return res.status(400).json({
                mensaje: 'Correo inválido'
            });
        }

        if (typeof telefono !== 'string' || !/^09\d{8}$/.test(telefono)) {
            return res.status(400).json({
                mensaje: 'Número de teléfono inválido'
            });
        }

        if (typeof direccion !== 'string' || !direccion.trim() || direccion.trim().length > 200) {
            return res.status(400).json({
                mensaje: 'Dirección inválida'
            });
        }

        if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf-8') > 72) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener la menos 8 carcateres y no superar los 72 bytes'
            });
        }

        const password_hash = await bcrypt.hash(password, 12);

        const cliente = await authModel.registrarCliente(
            nombre.trim(),
            apellido.trim(),
            cedula,
            correo.trim().toLowerCase(),
            telefono,
            direccion.trim(),
            password_hash
        );

        res.status(201).json({
            mensaje: 'Cliente registrado correctamente',
            cliente
        });

    } catch (error) {

        if (error.code === '23505') {
            return res.status(400).json({
                mensaje: 'la cédula o el correo ya se encuentran registrados'
            });
        }

        res.status(500).json({
            mensaje: 'Error al registrar al cliente'
        });
    }
}

async function login(req, res) {
    try {
        const { correo, password } = req.body ?? {};

        if (typeof correo !== 'string' || !correo.trim() || typeof password !== 'string' || !password || Buffer.byteLength(password, 'utf-8') > 72) {
            return res.status(400).json({
                mensaje: 'Debe ingresar un correo y contraseña válidos'
            });
        }

        const cliente = await authModel.buscarPorCorreo(correo.trim().toLowerCase());

        if (!cliente || !cliente.activo || !cliente.password_hash) {
            return res.status(401).json({
                mensaje: 'Credenciales incorrectas'
            });
        }

        const passwordValido = await bcrypt.compare(
            password,
            cliente.password_hash
        );

        if (!passwordValido) {
            return res.status(401).json({
                mensaje: 'Credenciales incorrectas'
            });
        }

        const token = jwt.sign({
            id: cliente.id,
            rol: cliente.rol
        },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '2h',
                algorithm: 'HS256'
            }
        );

        res.status(200).json({
            mensaje: 'Inicio de sesión exitoso',
            token,
            cliente: {
                id: cliente.id,
                nombre: cliente.nombre,
                apellido: cliente.apellido,
                correo: cliente.correo,
                rol: cliente.rol
            }
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al iniciar sesión'
        });
    }
}

module.exports = {
    registrar,
    login
};