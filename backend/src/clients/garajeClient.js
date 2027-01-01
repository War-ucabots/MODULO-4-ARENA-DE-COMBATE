async function acreditar(jugadorId, monto, referencia) {
  if (process.env.USAR_MOCKS !== 'false') {
    console.log(`[MOCK] ${jugadorId} recibe ${monto}`);
    return;
  }
  const res = await fetch(`${process.env.GARAJE_URL}/api/v1/jugadores/${jugadorId}/saldo`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ monto, operacion: 'CREDITO',
      concepto: 'Premio de combate', referencia_operacion: referencia }),
    signal: AbortSignal.timeout(8000)
  });
  if (!res.ok) throw new Error(`Garaje respondió ${res.status}`);
}

async function retirarPiezas(jugadorId, ids) {
  if (process.env.USAR_MOCKS !== 'false') {
    console.log(`[MOCK] Garaje retira de ${jugadorId}:`, ids);
    return;
  }
  const res = await fetch(`${process.env.GARAJE_URL}/api/v1/jugadores/${jugadorId}/embargo-piezas`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ piezas_confiscadas_ids: ids, motivo: 'EMBARGO' }),
    signal: AbortSignal.timeout(8000)
  });
  if (!res.ok) throw new Error(`Garaje respondió ${res.status}`);
}

module.exports = { acreditar, retirarPiezas };