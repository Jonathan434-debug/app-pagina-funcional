const db = require('../config/db');

class ServiceController {
  // POST /api/servicios
  static crear(req, res) {
    const { nombre, descripcion, precio } = req.body;
    if (!nombre) return res.status(400).json({ error: 'El nombre es obligatorio' });
    if (precio !== undefined && (isNaN(precio) || Number(precio) < 0))
      return res.status(400).json({ error: 'El precio debe ser un número mayor o igual a 0' });

    const r = db
      .prepare('INSERT INTO servicios (nombre, descripcion, precio) VALUES (?, ?, ?)')
      .run(nombre, descripcion || '', Number(precio) || 0);
    const servicio = db.prepare('SELECT * FROM servicios WHERE id = ?').get(r.lastInsertRowid);
    res.status(201).json({ mensaje: 'Servicio creado', servicio });
  }

  // GET /api/servicios
  static listar(req, res) {
    res.json(db.prepare('SELECT * FROM servicios ORDER BY id DESC').all());
  }

  // GET /api/servicios/:id
  static obtener(req, res) {
    const servicio = db.prepare('SELECT * FROM servicios WHERE id = ?').get(req.params.id);
    if (!servicio) return res.status(404).json({ error: 'Servicio no encontrado' });
    res.json(servicio);
  }

  // PUT /api/servicios/:id
  static actualizar(req, res) {
    const actual = db.prepare('SELECT * FROM servicios WHERE id = ?').get(req.params.id);
    if (!actual) return res.status(404).json({ error: 'Servicio no encontrado' });

    const { nombre, descripcion, precio } = req.body;
    if (precio !== undefined && (isNaN(precio) || Number(precio) < 0))
      return res.status(400).json({ error: 'El precio debe ser un número mayor o igual a 0' });

    db.prepare('UPDATE servicios SET nombre = ?, descripcion = ?, precio = ? WHERE id = ?').run(
      nombre || actual.nombre,
      descripcion !== undefined ? descripcion : actual.descripcion,
      precio !== undefined ? Number(precio) : actual.precio,
      req.params.id
    );
    const servicio = db.prepare('SELECT * FROM servicios WHERE id = ?').get(req.params.id);
    res.json({ mensaje: 'Servicio actualizado', servicio });
  }

  // DELETE /api/servicios/:id
  static eliminar(req, res) {
    const r = db.prepare('DELETE FROM servicios WHERE id = ?').run(req.params.id);
    if (r.changes === 0) return res.status(404).json({ error: 'Servicio no encontrado' });
    res.json({ mensaje: 'Servicio eliminado' });
  }
}

module.exports = ServiceController;
