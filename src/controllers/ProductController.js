const db = require('../config/db');

class ProductController {
  // POST /api/productos
  static crear(req, res) {
    const { titulo, artista, genero, trackId, precio } = req.body;
    if (!titulo || !artista || !genero)
      return res.status(400).json({ error: 'titulo, artista y genero son obligatorios' });
    if (precio !== undefined && (isNaN(precio) || Number(precio) < 0))
      return res.status(400).json({ error: 'El precio debe ser un número mayor o igual a 0' });

    const r = db
      .prepare('INSERT INTO productos (titulo, artista, genero, track_id, precio) VALUES (?, ?, ?, ?, ?)')
      .run(titulo, artista, genero, trackId || null, Number(precio) || 0);
    const producto = db.prepare('SELECT * FROM productos WHERE id = ?').get(r.lastInsertRowid);
    res.status(201).json({ mensaje: 'Producto creado', producto });
  }

  // GET /api/productos
  static listar(req, res) {
    res.json(db.prepare('SELECT * FROM productos ORDER BY id DESC').all());
  }

  // GET /api/productos/:id
  static obtener(req, res) {
    const producto = db.prepare('SELECT * FROM productos WHERE id = ?').get(req.params.id);
    if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(producto);
  }

  // PUT /api/productos/:id
  static actualizar(req, res) {
    const actual = db.prepare('SELECT * FROM productos WHERE id = ?').get(req.params.id);
    if (!actual) return res.status(404).json({ error: 'Producto no encontrado' });

    const { titulo, artista, genero, trackId, precio } = req.body;
    if (precio !== undefined && (isNaN(precio) || Number(precio) < 0))
      return res.status(400).json({ error: 'El precio debe ser un número mayor o igual a 0' });

    db.prepare('UPDATE productos SET titulo = ?, artista = ?, genero = ?, track_id = ?, precio = ? WHERE id = ?').run(
      titulo || actual.titulo,
      artista || actual.artista,
      genero || actual.genero,
      trackId !== undefined ? trackId : actual.track_id,
      precio !== undefined ? Number(precio) : actual.precio,
      req.params.id
    );
    const producto = db.prepare('SELECT * FROM productos WHERE id = ?').get(req.params.id);
    res.json({ mensaje: 'Producto actualizado', producto });
  }

  // DELETE /api/productos/:id
  static eliminar(req, res) {
    const r = db.prepare('DELETE FROM productos WHERE id = ?').run(req.params.id);
    if (r.changes === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json({ mensaje: 'Producto eliminado' });
  }
}

module.exports = ProductController;
