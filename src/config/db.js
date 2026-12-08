const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite'); // SQLite incluido en Node.js

// La base de datos es un archivo: database/musicas.db (se crea sola)
const db = new DatabaseSync(path.join(__dirname, '../../database/musicas.db'));
db.exec(fs.readFileSync(path.join(__dirname, '../../database/schema.sql'), 'utf8'));

module.exports = db;
