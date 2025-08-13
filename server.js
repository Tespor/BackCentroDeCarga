// index.js
require('dotenv').config();
const express = require('express');
const app = express();
const port = 3000;


const cors = require('cors')
app.use(express.json());
app.use(express.urlencoded({ extended: true }))
app.use(cors());


app.use(express.json());

const bateria = require('./Controllers/bateria_controller');
app.use('/bateria', bateria);


const temperatura = require('./Controllers/temperatura_controller');
app.use('/temperatura', temperatura);

const admins = require('./Controllers/admin_controller');
app.use('/admins', admins);

const lector = require('./Controllers/lector_controller');
app.use('/lector', lector);

const ultrasonido = require('./Controllers/ultrasonido_controller');
app.use('/ultrasonido', ultrasonido);

const voltaje = require('./Controllers/voltaje_controller');
app.use('/voltaje', voltaje);

// Iniciar el servidor
app.listen(port, () => {
    console.log(`Servidor escuchando en http://localhost:${port}`);
});
