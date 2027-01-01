const router = require('express').Router();
const mongoose = require('mongoose');
const decidir = require('../services/ganador');

router.post('/combates/:id/finalizar', async (req, res, next) => {
  try {
    const { id } = req.params;
    const bodyId = req.body?.combate_id;

    if (bodyId && bodyId !== id) {
      return res.status(400).json({ error: 'combate_id no coincide' });
    }

    const combates = mongoose.connection.collection('combates');
    const eventosCol = mongoose.connection.collection('eventos_combate');

    const combate = await combates.findOne({ combate_id: id });
    if (!combate) {
      return res.status(404).json({ error: 'Combate no existe' });
    }

    if (combate.estado === 'FINALIZADO') {
      return res.json({
        ganador_id: combate.ganador_id,
        perdedor_id: combate.perdedor_id,
        motivo: combate.motivo,
      });
    }

    const eventos = await eventosCol
      .find({ combate_id: id })
      .sort({ asalto_num: 1, creado_en: 1 })
      .toArray();

    const resultado = decidir(combate, eventos);
    if (!resultado) {
      return res.status(409).json({ error: 'El combate no ha terminado' });
    }

    const cierre = {
      ...resultado,
      estado: 'FINALIZADO',
      finalizado_en: new Date(),
    };

    const actualizado = await combates.findOneAndUpdate(
      { combate_id: id, estado: { $ne: 'FINALIZADO' } },
      { $set: cierre },
      { returnDocument: 'after' }
    );

    const final = actualizado?.value || actualizado || { ...combate, ...cierre };

    return res.json({
      ganador_id: final.ganador_id,
      perdedor_id: final.perdedor_id,
      motivo: final.motivo,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
