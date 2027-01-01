async function recibirDesecho(datos) {
  if (process.env.USAR_MOCKS !== 'false') {
    console.log('[MOCK] Chatarrería recibe:', datos.robot_id, datos.piezas_embargadas.length);
    return;
  }
  const res = await fetch(`${process.env.CHATARRERIA_URL}/api/v1/chatarreria/recepcion-desecho`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos), signal: AbortSignal.timeout(8000)
  });
  if (!res.ok) throw new Error(`Chatarrería respondió ${res.status}`);
}

module.exports = { recibirDesecho };