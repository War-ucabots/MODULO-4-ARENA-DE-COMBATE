const { Schema, model } = require('mongoose');

const texto = { type: String, required: true };

const liquidacion = new Schema({
  combate_id: { ...texto, unique: true },
  ganador_id: texto,
  perdedor_id: texto,
  premio_ganador: { type: Number, required: true, enum: [300], default: 300 },
  premio_participante: { type: Number, required: true, enum: [100], default: 100 },
  estado: { ...texto, enum: ['PENDIENTE', 'COMPLETADA', 'ERROR'], default: 'PENDIENTE' },
  ganador_pagado: { type: Boolean, default: false },
  perdedor_pagado: { type: Boolean, default: false }
}, { timestamps: { createdAt: 'creado_en', updatedAt: 'actualizado_en' } });

module.exports = model('Liquidacion', liquidacion, 'liquidaciones');