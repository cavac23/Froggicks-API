require('dotenv').config();
if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET no esta configurado");
}

const app = require('./src/app.js');
const pool = require('./src/configdb/db.js');
const PORT = process.env.PORT || 3000;

async function verificarConexion() {
    try {
        const resultado = await pool.query('SELECT NOW()');
        console.log('Conexión exitosa a Froggicks DB');
        console.log(resultado.rows);

        app.listen(PORT, '0.0.0.0', () => {
            console.log('Servidor de Froggicks en línea');
        });


    } catch (error) {
        console.error('Error de conexión a PostgreSQL', error);
        process.exit(1);
    }

}

verificarConexion();


