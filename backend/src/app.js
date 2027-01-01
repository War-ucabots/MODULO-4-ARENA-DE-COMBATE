const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json());

// Para comprobar el despliegue (no son parte de las 10 APIs)
app.get(['/', '/health'], (req, res) => {
  const conectada = mongoose.connection.readyState === 1;
  let codigoEstado;
  let mensajeEstado;

  if (conectada) {
    codigoEstado = 200;
    mensajeEstado = 'ok';
  } else {
    codigoEstado = 503;
    mensajeEstado = 'sin base de datos';
  }

  res.status(codigoEstado).json({
    modulo: 'M4 Arena',
    estado: mensajeEstado,
  });
});

app.use('/api/v1/arena', require('./routes'));

app.use((err, req, res, next) => {
  if (err.name === 'VersionError') {
    return res.status(409).json({ error: 'El combate cambió, reintenta' });
  }

  const status = err.status || err.statusCode || 500;
  let mensajeError;

  if (status === 500) {
    console.error(err);
    mensajeError = 'Error interno';
  } else {
    mensajeError = err.message;
  }

  res.status(status).json({ error: mensajeError });
});

module.exports = app;

//documentacion de swagger
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const swaggerDocument = YAML.load(require('path').join(__dirname, 'swagger.yaml'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));