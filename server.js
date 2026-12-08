require('dotenv').config();
const path = require('path');
const express = require('express');
require('./src/config/db'); // crea la base de datos y las tablas

class App {
  constructor() {
    this.app = express();
    this.port = process.env.PORT || 3000;
    this.middlewares();
    this.routes();
  }

  middlewares() {
    this.app.use(express.json());
    this.app.use(express.static(path.join(__dirname, 'public')));
    // CORS básico para poder conectar el frontend más adelante
    this.app.use((req, res, next) => {
      res.header('Access-Control-Allow-Origin', '*');
      res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      if (req.method === 'OPTIONS') return res.sendStatus(204);
      next();
    });
  }

  routes() {
    this.app.get('/', (req, res) => res.json({ mensaje: 'API Músicas funcionando' }));
    this.app.use('/api/auth', require('./src/routes/auth.routes'));
    this.app.use('/api/users', require('./src/routes/user.routes'));
    this.app.use('/api/productos', require('./src/routes/product.routes'));
    this.app.use('/api/servicios', require('./src/routes/service.routes'));
    this.app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));
  }

  start() {
    this.app.listen(this.port, () => console.log(`Servidor en http://localhost:${this.port}`));
  }
}

new App().start();
