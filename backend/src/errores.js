const ruta = (fn) => (req, res, next) => fn(req, res).catch(next);
const fallo = (status, message) => Object.assign(new Error(message), { status });
module.exports = { ruta, fallo };
