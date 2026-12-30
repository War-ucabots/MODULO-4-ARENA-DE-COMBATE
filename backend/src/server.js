require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/arena_combate_db')
  .then(() => {
    const puerto = process.env.PORT || 3004;
    app.listen(puerto, () => console.log(`Arena en http://localhost:${puerto}`));
  })
  .catch((e) => { console.error('No se pudo conectar a MongoDB:', e.message); process.exit(1); });
