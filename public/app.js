const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, r = document) => r.querySelector(s);
const GENEROS = ['Pop / Electropop', 'Alternative / Indie', 'Alternative Rock / Pop Rock', 'R&B / Hip-Hop', 'Electronic / Synthpop', 'Latin / Rock en Español'];

// Cliente de la API REST: envía el token en cada petición
class Api {
  constructor() { this.token = sessionStorage.getItem('token') || ''; }
  guardarToken(t) { this.token = t; t ? sessionStorage.setItem('token', t) : sessionStorage.removeItem('token'); }
  async pedir(metodo, url, cuerpo) {
    const r = await fetch(url, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', ...(this.token && { Authorization: 'Bearer ' + this.token }) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(d.error || 'Error ' + r.status); e.status = r.status; throw e; }
    return d;
  }
}

// Clase base: CRUD genérico (lista, formulario, editar y eliminar)
class Modulo {
  constructor(app, { ruta, titulo, plural, campos, cols }) {
    Object.assign(this, { app, ruta, titulo, plural, campos, cols });
    this.items = []; this.editando = null;
  }
  extra() { return ''; }
  acciones() { return ''; }
  prepara(d) { return d; }
  async mostrar() { this.items = await this.app.api.pedir('GET', this.ruta); this.pintar(); }
  campoHtml(c) {
    const v = this.editando ? (this.editando[c.dato || c.k] ?? '') : '';
    const req = c.req && !(c.soloCrear && this.editando) ? 'required' : '';
    const ctl = c.opciones
      ? `<select name="${c.k}">${c.opciones.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`
      : `<input name="${c.k}" type="${c.tipo || 'text'}" value="${c.tipo === 'password' ? '' : esc(v)}" placeholder="${c.ph || ''}" ${req} ${c.tipo === 'number' ? 'min="0" step="any"' : ''}>`;
    return `<div class="g"><label>${c.label}</label>${ctl}</div>`;
  }
  pintar() {
    const e = this.editando;
    $('#vista').innerHTML = `${this.extra()}
      <div class="card"><h3>${e ? 'Editar' : 'Nuevo'} ${this.titulo}</h3>
      <form id="f">${this.campos.map(c => this.campoHtml(c)).join('')}
      <div class="acc"><button class="btn">${e ? 'Actualizar' : 'Guardar'}</button>${e ? '<button type="button" class="btn sec" id="cancel">Cancelar</button>' : ''}</div></form></div>
      <div class="card"><h3>Lista de ${this.plural} (${this.items.length})</h3><div class="tab"><table>
      <thead><tr><th>#</th>${this.cols.map(c => `<th>${c[1]}</th>`).join('')}<th>Acciones</th></tr></thead>
      <tbody>${this.items.map(i => `<tr><td>${i.id}</td>${this.cols.map(c => `<td>${esc(i[c[0]])}</td>`).join('')}
      <td>${this.acciones(i)}<button class="btn sm" data-e="${i.id}">Editar</button> <button class="btn sm rojo" data-d="${i.id}">Eliminar</button></td></tr>`).join('')
        || '<tr><td colspan="9">Sin registros</td></tr>'}</tbody></table></div></div>`;
    $('#f').onsubmit = ev => this.guardar(ev);
    if (e) $('#cancel').onclick = () => { this.editando = null; this.pintar(); };
    document.querySelectorAll('[data-e]').forEach(b => b.onclick = () => {
      this.editando = this.items.find(i => i.id == b.dataset.e); this.pintar(); scrollTo(0, 0);
    });
    document.querySelectorAll('[data-d]').forEach(b => b.onclick = () => this.eliminar(b.dataset.d));
  }
  guardar(ev) {
    ev.preventDefault();
    const d = this.prepara(Object.fromEntries(new FormData(ev.target)));
    if (!d.password) delete d.password;
    return this.app.run(async () => {
      const api = this.app.api, id = this.editando?.id;
      if (id) await api.pedir('PUT', `${this.ruta}/${id}`, d); else await api.pedir('POST', this.ruta, d);
      this.editando = null; await this.mostrar();
      this.app.aviso(id ? 'Registro actualizado' : 'Registro creado');
    });
  }
  eliminar(id) {
    if (!confirm('¿Eliminar este registro?')) return;
    return this.app.run(async () => {
      await this.app.api.pedir('DELETE', `${this.ruta}/${id}`); await this.mostrar(); this.app.aviso('Registro eliminado');
    });
  }
}

class Productos extends Modulo {
  constructor(app) {
    super(app, {
      ruta: '/api/productos', titulo: 'producto (canción)', plural: 'productos',
      campos: [
        { k: 'titulo', label: 'Título', req: 1 }, { k: 'artista', label: 'Artista', req: 1 },
        { k: 'genero', label: 'Género', opciones: GENEROS },
        { k: 'trackId', dato: 'track_id', label: 'Link o ID de Spotify (opcional)' },
        { k: 'precio', label: 'Precio', tipo: 'number', req: 1 }
      ],
      cols: [['titulo', 'Título'], ['artista', 'Artista'], ['genero', 'Género'], ['precio', 'Precio']]
    });
  }
  extra() {
    return `<div class="card"><h3>Reproductor en vivo</h3><iframe id="sp" width="100%" height="152" allow="encrypted-media"
      src="https://open.spotify.com/embed/track/4ZO9iooMWdPKxB9w0Rb0gM?theme=0"></iframe></div>`;
  }
  acciones(i) { return i.track_id ? `<button class="btn sm" data-p="${esc(i.track_id)}">▶ Escuchar</button> ` : ''; }
  prepara(d) {
    if ((d.trackId || '').includes('track/')) d.trackId = d.trackId.split('track/')[1].split('?')[0];
    return d;
  }
  pintar() {
    super.pintar();
    document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
      $('#sp').src = 'https://open.spotify.com/embed/track/' + encodeURIComponent(b.dataset.p) + '?theme=0'; scrollTo(0, 0);
    });
  }
}

class Servicios extends Modulo {
  constructor(app) {
    super(app, {
      ruta: '/api/servicios', titulo: 'servicio (playlist)', plural: 'servicios',
      campos: [
        { k: 'nombre', label: 'Nombre', req: 1 }, { k: 'descripcion', label: 'Descripción' },
        { k: 'precio', label: 'Precio', tipo: 'number', req: 1 }
      ],
      cols: [['nombre', 'Nombre'], ['descripcion', 'Descripción'], ['precio', 'Precio']]
    });
  }
}

class Usuarios extends Modulo {
  constructor(app) {
    super(app, {
      ruta: '/api/users', titulo: 'usuario', plural: 'usuarios',
      campos: [
        { k: 'nombre', label: 'Nombre', req: 1 }, { k: 'email', label: 'Correo', tipo: 'email', req: 1 },
        { k: 'password', label: 'Contraseña (mín. 6)', tipo: 'password', req: 1, soloCrear: 1, ph: 'Déjela vacía para no cambiarla' },
        { k: 'rol', label: 'Rol', opciones: ['usuario', 'admin'] }
      ],
      cols: [['nombre', 'Nombre'], ['email', 'Correo'], ['rol', 'Rol']]
    });
  }
}

class App {
  constructor() {
    this.api = new Api();
    this.modulos = { productos: new Productos(this), servicios: new Servicios(this), usuarios: new Usuarios(this) };
  }
  iniciar() { this.api.token ? this.entrar() : this.pantallaLogin(); }
  aviso(t, err) {
    const m = $('#msg'); m.textContent = t; m.className = 'msg' + (err ? ' err' : ''); m.hidden = false;
    clearTimeout(this.t); this.t = setTimeout(() => (m.hidden = true), 3500);
  }
  async run(fn) {
    try { await fn(); } catch (e) {
      if (e.status === 401 && this.api.token) { this.api.guardarToken(''); this.pantallaLogin(); }
      this.aviso(e.message, true);
    }
  }
  pantallaLogin(registro) {
    $('#menu').hidden = true;
    $('#vista').innerHTML = `<div class="card login"><div class="tabs">
      <button class="btn ${registro ? '' : 'on'}" id="tl">Iniciar sesión</button><button class="btn ${registro ? 'on' : ''}" id="tr">Registrarse</button></div>
      <form id="f">${registro ? '<div class="g"><label>Nombre</label><input name="nombre" required></div>' : ''}
      <div class="g"><label>Correo</label><input name="email" type="email" required></div>
      <div class="g"><label>Contraseña</label><input name="password" type="password" minlength="6" required></div>
      <div class="acc"><button class="btn">${registro ? 'Crear cuenta' : 'Entrar'}</button></div></form></div>`;
    $('#tl').onclick = () => this.pantallaLogin(); $('#tr').onclick = () => this.pantallaLogin(true);
    $('#f').onsubmit = ev => {
      ev.preventDefault(); const d = Object.fromEntries(new FormData(ev.target));
      this.run(async () => {
        if (registro) await this.api.pedir('POST', '/api/users', d);
        const r = await this.api.pedir('POST', '/api/auth/login', { email: d.email, password: d.password });
        this.api.guardarToken(r.token); this.entrar();
      });
    };
  }
  entrar() {
    const m = $('#menu'); m.hidden = false;
    m.innerHTML = ['productos', 'servicios', 'usuarios', 'perfil'].map(n => `<button data-n="${n}">${n === 'perfil' ? 'Mi perfil' : n[0].toUpperCase() + n.slice(1)}</button>`).join('') + '<button id="out">Salir</button>';
    m.querySelectorAll('[data-n]').forEach(b => b.onclick = () => this.ir(b.dataset.n));
    $('#out').onclick = () => this.salir();
    this.ir('productos');
  }
  ir(n) {
    document.querySelectorAll('#menu [data-n]').forEach(b => b.classList.toggle('on', b.dataset.n === n));
    this.run(() => (n === 'perfil' ? this.perfil() : this.modulos[n].mostrar()));
  }
  async perfil() {
    const p = await this.api.pedir('GET', '/api/auth/perfil');
    $('#vista').innerHTML = `<div class="card"><h3>Mi perfil</h3><p><b>Nombre:</b> ${esc(p.nombre)}</p><p><b>Correo:</b> ${esc(p.email)}</p><p><b>Rol:</b> ${esc(p.rol)}</p></div>
      <div class="card"><h3>Cambiar contraseña</h3><form id="f"><div class="g"><label>Contraseña actual</label><input name="passwordActual" type="password" required></div>
      <div class="g"><label>Contraseña nueva</label><input name="passwordNueva" type="password" minlength="6" required></div><div class="acc"><button class="btn">Cambiar</button></div></form></div>`;
    $('#f').onsubmit = ev => {
      ev.preventDefault();
      this.run(async () => { await this.api.pedir('PUT', '/api/auth/password', Object.fromEntries(new FormData(ev.target))); ev.target.reset(); this.aviso('Contraseña actualizada'); });
    };
  }
  async salir() {
    try { await this.api.pedir('DELETE', '/api/auth/logout'); } catch { /* sesión ya vencida */ }
    this.api.guardarToken(''); this.pantallaLogin();
  }
}

window.app = new App();
app.iniciar();
