const express = require('express');
const router  = express.Router();
const axios = require('axios');

const AIO_KEY = process.env.ADAFRUIT_IO_KEY;
const username = process.env.ADAFRUIT_IO_USERNAME;
const BASE_URL = "https://io.adafruit.com/api/v2";

// Endpoint para obtener datos de Adafruit IO FUNCIONA
router.get('/ver', async (req, res) => {
    try {
        const feed = 'bateria'; 
        const response = await axios.get(`${BASE_URL}/${username}/feeds/${feed}/data/last`, {
            headers: {
                'X-AIO-Key': AIO_KEY
            }
        });

        res.json(response.data);
    } catch (error) {
        if (error.response?.status === 404) {
            // Feed existe pero no tiene datos
            return res.status(200).json({ message: 'No hay datos aún para este feed' });
        }
        console.error('Error al obtener datos:', error);
        res.status(500).json({ error: 'No se pudieron obtener los datos de Adafruit IO' });
    }
});

// Endpoint para recibir datos y enviarlos a Adafruit IO FUNCIONA
router.post('/cambiar', async (req, res) => {
    try {
        const feed = 'bateria';
        const value = req.body.value;

        console.log(`Valor recibido: ${value}`);
        console.log(`Usuario: ${username}`);
        console.log(`URL: ${BASE_URL}/${username}/feeds/${feed}/data`);

        const response = await axios.post(`${BASE_URL}/${username}/feeds/${feed}/data`, {
            value: value
        }, {
            headers: {
                'X-AIO-Key': AIO_KEY,
                'Content-Type': 'application/json'
            }
        });

        console.log('Respuesta de Adafruit:', response.data);

        res.status(200).json({ success: true, data: response.data });
    } catch (error) {
        console.error('Error al enviar datos:', error.response?.data || error.message);
        res.status(500).json({ error: 'No se pudieron enviar los datos a Adafruit IO,' });
    }
});


//obtener datos para gráfico de bateria FUNCIONA 
router.get('/grafica', async (req, res) => {
    try {
        const feedName = 'bateria';
        const today = new Date();
        const start = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0).toISOString();
        const end = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59).toISOString();

        const response = await axios.get(
            `${BASE_URL}/${username}/feeds/${feedName}/data/chart?start_time=${start}&end_time=${end}`,
            { headers: { 'X-AIO-Key': AIO_KEY } }
        );
        res.json(response.data);
    } catch (error) {
        console.error('Error al obtener gráfico:', error);
        res.status(500).json({ error: 'Error al obtener datos para gráfico' });
    }
});

// Eliminar el feed de batería
router.delete('/eliminar_feed', async (req, res) => {
    try {
        const feed = 'bateria';
        const url = `${BASE_URL}/${username}/feeds/${feed}`;
        await axios.delete(url, {
            headers: { 'X-AIO-Key': AIO_KEY }
        });
        res.json({ mensaje: `Feed ${feed} eliminado correctamente` });
    } catch (error) {
        console.error(error.response?.data || error.message);
        res.status(500).json({ error: 'No se pudo eliminar el feed bateria' });
    }
});

// Crear el feed de batería
router.post('/crear_feed', async (req, res) => {
    try {
        const feed = 'bateria';
        const url = `${BASE_URL}/${username}/feeds`;
        const response = await axios.post(url, {
            name: feed,
            description: req.body.description || 'Feed de batería'
        }, {
            headers: {
                'X-AIO-Key': AIO_KEY,
                'Content-Type': 'application/json'
            }
        });
        res.json({ mensaje: `Feed ${feed} creado correctamente`, data: response.data });
    } catch (error) {
        console.error(error.response?.data || error.message);
        res.status(500).json({ error: 'No se pudo crear el feed bateria' });
    }
});



module.exports = router;