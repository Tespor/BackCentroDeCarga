const express = require('express');
const router  = express.Router();
const axios = require('axios');

const AIO_KEY = process.env.ADAFRUIT_IO_KEY;
const username = process.env.ADAFRUIT_IO_USERNAME;
const BASE_URL = "https://io.adafruit.com/api/v2";

// Variable para el nombre del feed
const feed = 'temperatura';

// Eliminar un punto de datos específico del feed de temperatura
async function eliminarDatoTemperatura(data_id) {
    const url = `${BASE_URL}/${username}/feeds/${feed}/data/${data_id}`;
    return await axios.delete(url, {
        headers: { 'X-AIO-Key': AIO_KEY }
    });
}

// Ruta para eliminar un dato del feed de temperatura
router.delete('/eliminar', async (req, res) => {
    try {
        const { data_id } = req.body;

        if (!data_id) {
            return res.status(400).json({ error: 'Se requiere el ID del dato para eliminarlo' });
        }

        await eliminarDatoTemperatura(data_id);
        res.json({ mensaje: `Dato con ID ${data_id} eliminado del feed ${feed}` });
    } catch (error) {
        console.error(`Error al eliminar dato del feed ${feed}:`, error.response?.data || error.message);
        res.status(500).json({ error: `No se pudo eliminar el dato del feed ${feed}` });
    }
});

// Ruta para obtener todos los datos del feed temperatura funciona 
router.get('/listar', async (req, res) => {
    try {
        const url = `${BASE_URL}/${username}/feeds/${feed}/data`;
        const response = await axios.get(url, {
            headers: { 'X-AIO-Key': AIO_KEY }
        });

        res.json(response.data);
    } catch (error) {
        if (error.response?.status === 404) {
            // Feed existe pero no tiene datos
            return res.status(200).json({ message: 'No hay datos aún para este feed' });
        }
        console.error(`Error al obtener datos del feed ${feed}:`, error.response?.data || error.message);
        res.status(500).json({ error: `No se pudo obtener los datos del feed ${feed}` });
    }
});

// Obtener información del feed temperatura FUNCIONA
router.get('/ver', async (req, res) => {
    try {
        const feed = 'temperatura';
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

// Eliminar el feed temperatura FUNCIONA SI LO MATA 
router.delete('/eliminar_feed', async (req, res) => {
    try {
        const url = `${BASE_URL}/${username}/feeds/${feed}`;
        await axios.delete(url, {
            headers: { 'X-AIO-Key': AIO_KEY }
        });
        res.json({ mensaje: `Feed ${feed} eliminado correctamente` });
    } catch (error) {
        console.error(`Error al eliminar el feed ${feed}:`, error.response?.data || error.message);
        res.status(500).json({ error: `No se pudo eliminar el feed ${feed}` });
    }
});


//Mandar dato de temperatura FUNCIONA
router.post('/cambiar', async (req, res) => {
    try {
        const feed = 'temperatura';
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
        res.status(500).json({ error: 'No se pudieron enviar los datos a Adafruit IO' });
    }
});

// Crear feed "temperatura"
router.post('/crear_feed', async (req, res) => {
    try {
        const feed = 'temperatura';
        const url = `${BASE_URL}/${username}/feeds`;

        const response = await axios.post(url, {
            name: feed,
            description: req.body.description || 'Feed de temperatura'
        }, {
            headers: {
                'X-AIO-Key': AIO_KEY,
                'Content-Type': 'application/json'
            }
        });

        res.json({
            mensaje: `Feed ${feed} creado correctamente`,
            data: response.data
        });
    } catch (error) {
        console.error(error.response?.data || error.message);
        res.status(500).json({ error: `No se pudo crear el feed ${feed}` });
    }
});


module.exports = router;