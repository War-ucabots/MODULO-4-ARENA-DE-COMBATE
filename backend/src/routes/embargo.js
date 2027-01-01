const router = require('express').Router();
const mongoose = require('mongoose');
const { retirarPiezas } = require('../clients/garajeClient');
const { recibirDesecho } = require('../clients/chatarreriaClient');

function danadas(robot) {
  const todas = [
    robot.chasis && { ...robot.chasis, tipo: 'chasis' },
    ...(robot.armas || []).map((a) => ({ ...a, tipo: 'arma' })),
    robot.escudo && { ...robot.escudo, tipo: 'escudo' }
  ].filter(Boolean);
  if (robot.chasis?.hp_actual < 25) return todas;
  return todas.filter((p) => p.hp_actual < 25);
}

router.post('/liquidacion/embargos', async (req, res, next) => {
  try {
    const id = req.body?.combate_id;
    if (typeof id !== 'string' || !id)
      return res.status(400).json({ error: 'Falta combate_id' });

    const col = mongoose.connection.collection('combates');
    const c = await col.findOne({ combate_id: id });
    if (!c) return res.status(404).json({ error: 'Combate no existe' });
    if (c.estado !== 'FINALIZADO')
      return res.status(409).json({ error: 'El combate no ha finalizado' });

    const enviadas = [];
    for (const [jugador, robots] of [[c.jugador_p1_id, c.robots_p1], [c.jugador_p2_id, c.robots_p2]]) {
      for (const robot of robots) {
        const piezas = danadas(robot);
        if (!piezas.length) continue;
        const clave = `${jugador}:${robot.robot_id}`;

        if (!c.embargos_retirados?.includes(clave)) {
          await retirarPiezas(jugador, piezas.map((p) => p.pieza_instancia_id));
          await col.updateOne({ combate_id: id }, { $addToSet: { embargos_retirados: clave } });
        }
        if (!c.embargos_enviados?.includes(clave)) {
          await recibirDesecho({ robot_id: robot.robot_id, combate_id: id,
            jugador_anterior_id: jugador, piezas_embargadas: piezas,
            hp_restante: robot.chasis.hp_actual });
          await col.updateOne({ combate_id: id }, { $addToSet: { embargos_enviados: clave } });
        }
        enviadas.push(...piezas.map(({ pieza_instancia_id, tipo, hp_actual }) =>
          ({ pieza_instancia_id, tipo, hp_restante: hp_actual })));
      }
    }
    res.json({ embargo_ejecutado: enviadas.length > 0, enviadas_a_m2: enviadas });
  } catch (err) {
    next(err);
  }
});

module.exports = router;