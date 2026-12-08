const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../config/db');

class AuthController {
  // POST /api/auth/login
  static login(req, res) {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'Email y contraseña son obligatorios' });

    const user = db.prepare('SELECT * FROM usuarios WHERE email = ?').get(email.toLowerCase());
    if (!user || !bcrypt.compareSync(password, user.password))
      return res.status(401).json({ error: 'Credenciales incorrectas' });

    const token = jwt.sign(
      { id: user.id, email: user.email, rol: user.rol },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES || '2h' }
    );

    res.json({
      mensaje: 'Autenticación exitosa',
      token,
      usuario: { id: user.id, nombre: user.nombre, email: user.email, rol: user.rol }
    });
  }

  // GET /api/auth/perfil  (datos del usuario autenticado)
  static perfil(req, res) {
    const user = db
      .prepare('SELECT id, nombre, email, rol, creado_en FROM usuarios WHERE id = ?')
      .get(req.usuario.id);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json(user);
  }

  // PUT /api/auth/password  (cambiar contraseña)
  static cambiarPassword(req, res) {
    const { passwordActual, passwordNueva } = req.body;
    if (!passwordActual || !passwordNueva)
      return res.status(400).json({ error: 'passwordActual y passwordNueva son obligatorias' });
    if (passwordNueva.length < 6)
      return res.status(400).json({ error: 'La contraseña nueva debe tener mínimo 6 caracteres' });

    const user = db.prepare('SELECT * FROM usuarios WHERE id = ?').get(req.usuario.id);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    if (!bcrypt.compareSync(passwordActual, user.password))
      return res.status(401).json({ error: 'La contraseña actual es incorrecta' });

    db.prepare('UPDATE usuarios SET password = ? WHERE id = ?').run(
      bcrypt.hashSync(passwordNueva, 10),
      user.id
    );
    res.json({ mensaje: 'Contraseña actualizada' });
  }

  // DELETE /api/auth/logout  (cerrar sesión: el token deja de servir)
  static logout(req, res) {
    db.prepare('INSERT OR IGNORE INTO tokens_revocados (token) VALUES (?)').run(req.token);
    res.json({ mensaje: 'Sesión cerrada' });
  }
}

module.exports = AuthController;
