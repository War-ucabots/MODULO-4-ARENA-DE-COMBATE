const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/v1/arena', require('./routes'));
app.use((err, req, res, next) => {
  if (err.name === 'VersionError') return res.status(409).json({ error: 'El combate cambió, reintenta' });
  const status = err.status || err.statusCode || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Error interno' : err.message });
});
module.exports = app;
