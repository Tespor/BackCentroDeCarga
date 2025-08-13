const express = require('express');
const router  = express.Router();
const axios = require('axios');

const AIO_KEY = process.env.ADAFRUIT_IO_KEY;
const username = process.env.ADAFRUIT_IO_USERNAME;
const BASE_URL = "https://io.adafruit.com/api/v2";

// Guardar UID de la tarjeta en Adafruit FUNCIONA
router.post('/guardar', async (req, res) => {
    try {
        const feed = 'tarjeta';
        const uid = req.body.value; // ejemplo: "A1B2C3D4"

        const response = await axios.post(`${BASE_URL}/${username}/feeds/${feed}/data`, {
            value: uid
        }, {
            headers: {
                'X-AIO-Key': AIO_KEY,
                'Content-Type': 'application/json'
            }
        });

        res.json({ success: true, data: response.data });
    } catch (error) {
        console.error(error.response?.data || error.message);
        res.status(500).json({ error: error });
    }
});

// Obtener la última tarjeta leída FUNCIONA
router.get('/ver', async (req, res) => {
    try {
        const feed = 'tarjeta';
        const response = await axios.get(`${BASE_URL}/${username}/feeds/${feed}/data/last`, {
            headers: { 'X-AIO-Key': AIO_KEY }
        });
        res.json(response.data);
    } catch (error) {
        if (error.response?.status === 404) {
            // Feed existe pero no tiene datos
            return res.status(200).json({ message: 'No hay datos aún para este feed' });
        }
        res.status(500).json({ error: 'Error al obtener tarjeta' });
    }
});

// Eliminar el feed de tarjetas FUNCIONA 
router.delete('/eliminar_feed', async (req, res) => {
    try {
        const feed = 'tarjeta';
        const url = `${BASE_URL}/${username}/feeds/${feed}`;
        await axios.delete(url, {
            headers: { 'X-AIO-Key': AIO_KEY }
        });
        res.json({ mensaje: `Feed ${feed} eliminado correctamente` });
    } catch (error) {
        console.error(error.response?.data || error.message);
        res.status(500).json({ error: 'No se pudo eliminar el feed tarjeta' });
    }
});

// Crear el feed de tarjetas FUNCIONA
router.post('/crear_feed', async (req, res) => {
    try {
        const feed = 'tarjeta';
        const url = `${BASE_URL}/${username}/feeds`;
        const response = await axios.post(url, {
            name: feed,
            description: req.body.description || 'Feed de tarjetas RFID'
        }, {
            headers: {
                'X-AIO-Key': AIO_KEY,
                'Content-Type': 'application/json'
            }
        });
        res.json({ mensaje: `Feed ${feed} creado correctamente`, data: response.data });
    } catch (error) {
        console.error(error.response?.data || error.message);
        res.status(500).json({ error: 'No se pudo crear el feed tarjeta' });
    }
});

module.exports = router;