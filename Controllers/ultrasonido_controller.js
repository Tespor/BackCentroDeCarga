const express = require('express');
const router  = express.Router();
const axios = require('axios');

const AIO_KEY = process.env.ADAFRUIT_IO_KEY;
const username = process.env.ADAFRUIT_IO_USERNAME;
const BASE_URL = "https://io.adafruit.com/api/v2";

// Obtener última distancia medida FUNCIONA
router.get('/ver', async (req, res) => {
    try {
        const feed = 'ultrasonico';
        const response = await axios.get(`${BASE_URL}/${username}/feeds/${feed}/data/last`, {
            headers: { 'X-AIO-Key': AIO_KEY }
        });
        res.json(response.data);
    } catch (error) {
        if (error.response?.status === 404) {
            // Feed existe pero no tiene datos
            return res.status(200).json({ message: 'No hay datos aún para este feed' });
        }
        res.status(500).json({ error: 'Error al obtener distancia' });
    }
});

// Guardar distancia del sensor ultrasónico FUNCIONA
router.post('/cambiar', async (req, res) => {
    try {
        const feed = 'ultrasonico';
        const distancia = req.body.value;

        const response = await axios.post(`${BASE_URL}/${username}/feeds/${feed}/data`, {
            value: distancia
        }, {
            headers: {
                'X-AIO-Key': AIO_KEY,
                'Content-Type': 'application/json'
            }
        });

        res.json({ success: true, data: response.data });
    } catch (error) {
        console.error(error.response?.data || error.message);
        res.status(500).json({ error: 'Error al enviar distancia' });
    }
});


// Eliminar el feed de ultrasonico FUNCIONA
router.delete('/eliminar_feed', async (req, res) => {
    try {
        const feed = 'ultrasonico';
        const url = `${BASE_URL}/${username}/feeds/${feed}`;
        await axios.delete(url, {
            headers: { 'X-AIO-Key': AIO_KEY }
        });
        res.json({ mensaje: `Feed ${feed} eliminado correctamente` });
    } catch (error) {
        console.error(error.response?.data || error.message);
        res.status(500).json({ error: 'No se pudo eliminar el feed ultrasonico' });
    }
});

// Crear el feed de ultrasonico FUNCIONA
router.post('/crear_feed', async (req, res) => {
    try {
        const feed = 'ultrasonico';
        const url = `${BASE_URL}/${username}/feeds`;
        const response = await axios.post(url, {
            name: feed,
            description: req.body.description || 'Feed de sensor ultrasonico'
        }, {
            headers: {
                'X-AIO-Key': AIO_KEY,
                'Content-Type': 'application/json'
            }
        });
        res.json({ mensaje: `Feed ${feed} creado correctamente`, data: response.data });
    } catch (error) {
        console.error(error.response?.data || error.message);
        res.status(500).json({ error: 'No se pudo crear el feed ultrasonico' });
    }
});

module.exports = router;