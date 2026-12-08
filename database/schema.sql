-- Esquema de la base de datos del proyecto "Músicas" (SQLite)
CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  rol TEXT NOT NULL DEFAULT 'usuario',
  creado_en TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Productos: catálogo de canciones
CREATE TABLE IF NOT EXISTS productos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo TEXT NOT NULL,
  artista TEXT NOT NULL,
  genero TEXT NOT NULL,
  track_id TEXT,
  precio REAL NOT NULL DEFAULT 0,
  creado_en TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Servicios: playlists
CREATE TABLE IF NOT EXISTS servicios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  descripcion TEXT DEFAULT '',
  precio REAL NOT NULL DEFAULT 0,
  creado_en TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Tokens de sesiones cerradas (logout)
CREATE TABLE IF NOT EXISTS tokens_revocados (
  token TEXT PRIMARY KEY,
  revocado_en TEXT DEFAULT CURRENT_TIMESTAMP
);
