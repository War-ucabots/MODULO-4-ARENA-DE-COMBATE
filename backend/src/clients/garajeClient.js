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

module.exports = { acreditar };