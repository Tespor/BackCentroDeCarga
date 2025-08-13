const express = require('express');
const router  = express.Router();
const axios = require('axios');

const AIO_KEY = process.env.ADAFRUIT_IO_KEY;
const username = process.env.ADAFRUIT_IO_USERNAME;
const BASE_URL = "https://io.adafruit.com/api/v2";




// Obtener la última tarjeta leída FUNCIONA
router.get('/ver', async (req, res) => {
    try {
        const feed = 'voltaje';
        const response = await axios.get(`${BASE_URL}/${username}/feeds/${feed}/data/last`, {
            headers: { 'X-AIO-Key': AIO_KEY }
        });
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener tarjeta' });
    }
});

module.exports = router;