const router = require('express').Router();
const mongoose = require('mongoose');
const Liquidacion = require('../models/liquidacion');
const { acreditar } = require('../clients/garajeClient');

router.put('/liquidacion/premios', async (req, res, next) => {
  try {
    const id = req.body?.combate_id;
    if (typeof id !== 'string' || !id)
      return res.status(400).json({ error: 'Falta combate_id' });

    const c = await mongoose.connection.collection('combates').findOne({ combate_id: id });
    if (!c) return res.status(404).json({ error: 'Combate no existe' });
    if (c.estado !== 'FINALIZADO')
      return res.status(409).json({ error: 'El combate no ha finalizado' });

    const l = await Liquidacion.findOne({ combate_id: id }) || await Liquidacion.create({
      combate_id: id, ganador_id: c.ganador_id, perdedor_id: c.perdedor_id });

    try {
      if (!l.ganador_pagado) {
        await acreditar(l.ganador_id, l.premio_ganador, `premio-${id}-ganador`);
        l.ganador_pagado = true;
        await l.save();
      }
      if (!l.perdedor_pagado) {
        await acreditar(l.perdedor_id, l.premio_participante, `premio-${id}-perdedor`);
        l.perdedor_pagado = true;
      }
      l.estado = 'COMPLETADA';
      await l.save();
    } catch (err) {
      console.error(err);
      l.estado = 'ERROR';
      await l.save();
      return res.status(502).json({ error: 'No se pudo pagar, reintenta' });
    }
    res.json({ premios_acreditados: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;