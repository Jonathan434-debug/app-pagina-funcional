# API Músicas - GA4-220501096-AA1-EV01

API REST con Node.js (22.13 o superior), Express y SQLite (módulo integrado de Node).
Autenticación con JWT. Formato de intercambio: JSON. Programación orientada a objetos.

## Ejecución
```
npm install
npm start
```
Servidor: http://localhost:3000 (la base de datos `database/musicas.db` se crea sola).

## Probar sin Postman
Con el servidor encendido abra: http://localhost:3000/probador.html

## Endpoints
| Módulo | Método | Ruta | Descripción | Token |
|---|---|---|---|---|
| Autenticación | POST | /api/auth/login | Iniciar sesión (devuelve token) | No |
| Autenticación | GET | /api/auth/perfil | Ver datos del usuario autenticado | Sí |
| Autenticación | PUT | /api/auth/password | Cambiar contraseña | Sí |
| Autenticación | DELETE | /api/auth/logout | Cerrar sesión (invalida el token) | Sí |
| Usuarios | POST | /api/users | Crear usuario | No |
| Usuarios | GET | /api/users, /api/users/:id | Listar / consultar | Sí |
| Usuarios | PUT | /api/users/:id | Actualizar | Sí |
| Usuarios | DELETE | /api/users/:id | Eliminar | Sí |
| Productos | POST | /api/productos | Crear producto (canción) | Sí |
| Productos | GET | /api/productos, /api/productos/:id | Listar / consultar | Sí |
| Productos | PUT | /api/productos/:id | Actualizar | Sí |
| Productos | DELETE | /api/productos/:id | Eliminar | Sí |
| Servicios | POST | /api/servicios | Crear servicio (playlist) | Sí |
| Servicios | GET | /api/servicios, /api/servicios/:id | Listar / consultar | Sí |
| Servicios | PUT | /api/servicios/:id | Actualizar | Sí |
| Servicios | DELETE | /api/servicios/:id | Eliminar | Sí |

Header para rutas protegidas: `Authorization: Bearer <token>`

## Aplicación web (GA4-220501096-AA1-EV02)
Con el servidor encendido, abra **http://localhost:3000** : pantalla de inicio de sesión / registro y, después,
módulos de Productos (canciones con reproductor de Spotify), Servicios (playlists), Usuarios y Mi perfil.
El frontend (`public/index.html`, `styles.css`, `app.js`) usa clases de JavaScript y consume la API REST con `fetch`.
La página `public/probador.html` sigue disponible para probar los endpoints.
