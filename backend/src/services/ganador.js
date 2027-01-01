const HP_MINIMO_OPERATIVO = 25;
const ASALTOS_PARA_DECISION = 3;
const PUNTOS_VICTORIA_ANTICIPADA = 2;
/*valida si un robot tiene el minimo hp para considerarse activo */
const estaVivo = (robot) => (robot?.chasis?.hp_actual ?? 0) >= HP_MINIMO_OPERATIVO;

const sumarCampo = (eventos, campo) =>
  eventos.reduce((total, ev) => total + (ev?.[campo] || 0), 0);

/* calcula el porcentaje de hp del robot activo */
const porcentajeHpActivo = (robots = [], activoId) => {
  const robot = robots.find((r) => r.robot_id === activoId);

  if (!robot?.chasis) return 0;
  const max = robot.chasis.hp_max || 100;
  return (robot.chasis.hp_actual ?? 0) / max;
};

/* genera el objeto de resultado dependiendo del ganador */
const crearResultado = (combate, ganadorEsP1, motivo) => ({
  ganador_id: ganadorEsP1 ? combate.jugador_p1_id : combate.jugador_p2_id,
  perdedor_id: ganadorEsP1 ? combate.jugador_p2_id : combate.jugador_p1_id,
  motivo,
});

/* resuelve el desempate en los casos existentes */
function resolverDesempate(combate, eventos) {
  const hp1 = porcentajeHpActivo(combate.robots_p1, combate.robot_activo_p1);
  const hp2 = porcentajeHpActivo(combate.robots_p2, combate.robot_activo_p2);
  if (hp1 !== hp2) return hp1 > hp2;

  const danoRecibidoP1 = sumarCampo(eventos, 'dano_p1');
  const danoRecibidoP2 = sumarCampo(eventos, 'dano_p2');
  if (danoRecibidoP1 !== danoRecibidoP2) return danoRecibidoP1 < danoRecibidoP2;

  return true;
}
/* decide si hay un ganador y devuelve el resultado o null si no hay decision */
module.exports = function decidir(combate, eventos = []) {
  const { p1, p2 } = combate.marcador;
  const vivoP1 = combate.robots_p1.some(estaVivo);
  const vivoP2 = combate.robots_p2.some(estaVivo);

  if (vivoP1 !== vivoP2) {
    return crearResultado(combate, vivoP1, 'KO');
  }

  if (!vivoP1 && !vivoP2) {
    const ganaP1 = p1 !== p2 ? p1 > p2 : resolverDesempate(combate, eventos);
    return crearResultado(combate, ganaP1, 'KO');
  }

  if (p1 >= PUNTOS_VICTORIA_ANTICIPADA || p2 >= PUNTOS_VICTORIA_ANTICIPADA) {
    return crearResultado(combate, p1 > p2, 'PUNTOS');
  }

  const asaltosJugados = new Set(eventos.map((e) => e.asalto_num)).size;
  if (asaltosJugados < ASALTOS_PARA_DECISION) {
    return null;
  }

  const ganaP1 = p1 !== p2 ? p1 > p2 : resolverDesempate(combate, eventos);
  return crearResultado(combate, ganaP1, 'PUNTOS');
};
