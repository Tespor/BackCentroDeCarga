const express = require('express');
const router = express.Router();
const axios = require('axios');

//Modelos y utils
const Admin = require('../Models/admin_model');
const validateToken = require('../utils/authToken');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const SECRET_KEY = 'holaMundo';

const AIO_KEY = process.env.ADAFRUIT_IO_KEY;
const username = process.env.ADAFRUIT_IO_USERNAME;
const BASE_URL = "https://io.adafruit.com/api/v2";


router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email y contraseña son requeridos' });
    }

    const user = await Admin.findOne({ where: { email } });

    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const token = jwt.sign({
        id: user.id,
        permissions: user.permissions,
        email: user.email,
        password: user.password
    },
        SECRET_KEY, { expiresIn: '1h' });

    res.json({
        user: user,
        token: token
    });

});

router.post('/ingresar', validateToken, async (req, res) => {

    const user_data = req.body;

    const existe = await Admin.findOne({ where: { email: user_data.email } })
    if (existe) {
        console.log(`EL USUARIO CON EL EMAIL : ${user_data.email} YA EXISTE`);
        return res.status(409).send({
            error: `EL USUARIO CON EL EMAIL : ${user_data.email} YA EXISTE`

        });
    }

    try {
        const hash = await bcrypt.hash(user_data.password, 10);
        user_data.password = hash;
        await Admin.create(user_data);
        console.log('USUARIO REGISTRADO CORRECTAMENTE');

        res.send({
            message: 'USUARIO REGISTRADO CORRECTAMENTE',
            user: user_data
        });
    }
    catch (error) {
        console.log('OCURRIO UN ERROR AL REGISTRAR UN USUARIO', error);
        return res.status(400).send(error);
    }
});

router.post('/register', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validar datos
        if (!email || !password) {
            return res.status(400).json({ error: 'Email y contraseña son requeridos.' });
        }

        // Verificar si ya existe un admin con ese email
        const existingAdmin = await Admin.findOne({ where: { email } });

        if (existingAdmin) {
            return res.status(409).json({ error: 'Ya existe un administrador con ese email.' });
        }

        // Encriptar la contraseña
        const hashedPassword = await bcrypt.hash(password, 10);

        // Crear el nuevo admin
        const newAdmin = await Admin.create({
            email,
            password: hashedPassword
        });

        return res.status(201).json({
            message: 'Administrador registrado correctamente.',
            admin: {
                id: newAdmin.id,
                email: newAdmin.email
            }
        });

    } catch (error) {
        console.error('Error al registrar administrador:', error);
        return res.status(500).json({ error: 'Error interno al registrar el administrador.' });
    }
});


//Traer todos los feeds FUNCIONA 
router.get('/todos_los_feeds', async (req, res) => {
    try {
        const url = `${BASE_URL}/${username}/feeds`;
        const response = await axios.get(url, {
            headers: {
                'X-AIO-Key': AIO_KEY
            }
        });
        res.json(response.data);
    } catch (error) {
        console.error('Error al obtener los feeds:', error.response?.data || error.message);
        res.status(500).json({ error: 'No se pudo obtener la lista de feeds.' });
    }
});

// Actualizar un punto de datos específico (Update Data Point)
router.put('/actualizar_dato/:feedName/:dataId', async (req, res) => {
    try {
        const { feedName, dataId } = req.params;
        const { valor } = req.body;
        const url = `${BASE_URL}/${username}/feeds/${feedName}/data/${dataId}`;
        const response = await axios.put(url, {
            value: valor
        }, {
            headers: {
                'X-AIO-Key': AIO_KEY,
                'Content-Type': 'application/json'
            }
        });
        res.json({ mensaje: 'Dato actualizado correctamente', data: response.data });
    } catch (error) {
        console.error('Error al actualizar dato:', error.response?.data || error.message);
        res.status(500).json({ error: 'No se pudo actualizar el dato.' });
    }
});

// Crear un nuevo feed (Create Feed) FUNCIONA
router.post('/crear_feed', async (req, res) => {
    try {
        const { feedName, description } = req.body;
        const url = `${BASE_URL}/${username}/feeds`;
        const response = await axios.post(url, {
            name: feedName,
            description: description || ''
        }, {
            headers: {
                'X-AIO-Key': AIO_KEY,
                'Content-Type': 'application/json'
            }
        });
        res.json({ mensaje: 'Feed creado correctamente', data: response.data });
    } catch (error) {
        console.error('Error al crear feed:', error.response?.data || error.message);
        res.status(500).json({ error: 'No se pudo crear el feed.' });
    }
});

// Actualizar la configuración de un feed (Update Feed)
router.put('/actualizar_feed/:feedName', async (req, res) => {
    try {
        const { feedName } = req.params;
        const { name, description } = req.body;
        const url = `${BASE_URL}/${username}/feeds/${feedName}`;
        const response = await axios.put(url, {
            name: name || feedName,
            description: description || ''
        }, {
            headers: {
                'X-AIO-Key': AIO_KEY,
                'Content-Type': 'application/json'
            }
        });
        res.json({ mensaje: 'Feed actualizado correctamente', data: response.data });
    } catch (error) {
        console.error('Error al actualizar feed:', error.response?.data || error.message);
        res.status(500).json({ error: 'No se pudo actualizar el feed.' });
    }
});


// Eliminar un feed por nombre (Delete Feed)
router.delete('/eliminar_feed/:feedName', async (req, res) => {
    try {
        const { feedName } = req.params;
        const url = `${BASE_URL}/${username}/feeds/${feedName}`;
        await axios.delete(url, {
            headers: { 'X-AIO-Key': AIO_KEY }
        });
        res.json({ mensaje: `Feed ${feedName} eliminado correctamente` });
    } catch (error) {
        console.error('Error al eliminar el feed:', error.response?.data || error.message);
        res.status(500).json({ error: `No se pudo eliminar el feed ${req.params.feedName}` });
    }
});

module.exports = router;