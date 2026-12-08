const bcrypt = require('bcryptjs');
const db = require('../config/db');

const CAMPOS = 'id, nombre, email, rol, creado_en'; // nunca devolver la contraseña

class UserController {
  // POST /api/users
  static crear(req, res) {
    const { nombre, email, password, rol } = req.body;
    if (!nombre || !email || !password)
      return res.status(400).json({ error: 'nombre, email y password son obligatorios' });
    if (password.length < 6)
      return res.status(400).json({ error: 'La contraseña debe tener mínimo 6 caracteres' });

    try {
      const hash = bcrypt.hashSync(password, 10);
      const r = db
        .prepare('INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)')
        .run(nombre, email.toLowerCase(), hash, rol === 'admin' ? 'admin' : 'usuario');
      const usuario = db.prepare(`SELECT ${CAMPOS} FROM usuarios WHERE id = ?`).get(r.lastInsertRowid);
      res.status(201).json({ mensaje: 'Usuario creado', usuario });
    } catch (error) {
      if (/UNIQUE|constraint/i.test(error.message))
        return res.status(409).json({ error: 'El email ya está registrado' });
      res.status(500).json({ error: error.message });
    }
  }

  // GET /api/users
  static listar(req, res) {
    res.json(db.prepare(`SELECT ${CAMPOS} FROM usuarios`).all());
  }

  // GET /api/users/:id
  static obtener(req, res) {
    const user = db.prepare(`SELECT ${CAMPOS} FROM usuarios WHERE id = ?`).get(req.params.id);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json(user);
  }

  // PUT /api/users/:id
  static actualizar(req, res) {
    const actual = db.prepare('SELECT * FROM usuarios WHERE id = ?').get(req.params.id);
    if (!actual) return res.status(404).json({ error: 'Usuario no encontrado' });

    const { nombre, email, password, rol } = req.body;
    const hash = password ? bcrypt.hashSync(password, 10) : actual.password;

    try {
      db.prepare('UPDATE usuarios SET nombre = ?, email = ?, password = ?, rol = ? WHERE id = ?').run(
        nombre || actual.nombre,
        email ? email.toLowerCase() : actual.email,
        hash,
        rol || actual.rol,
        req.params.id
      );
      const usuario = db.prepare(`SELECT ${CAMPOS} FROM usuarios WHERE id = ?`).get(req.params.id);
      res.json({ mensaje: 'Usuario actualizado', usuario });
    } catch (error) {
      if (/UNIQUE|constraint/i.test(error.message))
        return res.status(409).json({ error: 'El email ya está registrado' });
      res.status(500).json({ error: error.message });
    }
  }

  // DELETE /api/users/:id
  static eliminar(req, res) {
    const r = db.prepare('DELETE FROM usuarios WHERE id = ?').run(req.params.id);
    if (r.changes === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ mensaje: 'Usuario eliminado' });
  }
}

module.exports = UserController;
