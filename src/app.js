const express = require('express');
const cors = require('cors');
const routesCategoria = require('./routes/routesCategoria.js');
const routesProducto = require('./routes/routesProducto.js');
const routesCliente = require('./routes/routesCliente.js');
const routesPedido = require('./routes/routesPedido.js');
const routesAuth = require('./routes/routesAuth.js');

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:4200'
}));
app.use(express.json());

app.get('/', (req, res) => {
    res.status(200).json({
        mensaje: 'Bienvenidos a Froggicks Ecuador'
    });
});

app.use('/categorias', routesCategoria);
app.use('/productos', routesProducto);
app.use('/clientes', routesCliente);
app.use('/pedidos', routesPedido);
app.use('/auth', routesAuth);

module.exports = app;