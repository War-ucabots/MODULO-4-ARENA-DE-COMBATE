const fs = require('fs');
const router = require('express').Router();

// Carga cada archivo de esta carpeta: así las ramas no chocan aquí
for (const archivo of fs.readdirSync(__dirname).sort()) {
  if (archivo.endsWith('.js') && archivo !== 'index.js') router.use(require(`./${archivo}`));
}
module.exports = router;
