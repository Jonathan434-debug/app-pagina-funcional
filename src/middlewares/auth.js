const jwt = require('jsonwebtoken');
const db = require('../config/db');

module.exports = function verificarToken(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Token requerido' });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }

  const cerrado = db.prepare('SELECT 1 AS x FROM tokens_revocados WHERE token = ?').get(token);
  if (cerrado) return res.status(401).json({ error: 'Sesión cerrada, inicie sesión de nuevo' });

  req.usuario = payload;
  req.token = token;
  next();
};
