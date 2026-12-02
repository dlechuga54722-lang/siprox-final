/* Demo de funciones principales de SIPROX
   Cuentas de prueba: todas usan Demo1234; Diego es líder, Jorge miembro y las demás están disponibles en el selector. */

const KEY = 'siprox-demo';
const ESTADOS = { PENDIENTE: 'Pendiente', EN_PROGRESO: 'En progreso', COMPLETADA: 'Completada' };
const ROLES = { MIEMBRO: 'Miembro', LIDER: 'Líder' };
const NIVEL = { MIEMBRO: 0, LIDER: 1 };
const SESION_MIN = 30;
const USUARIOS_EJEMPLO = [
  { id: 'u3', nombre: 'Ana Torres', correo: 'ana.torres@siprox.com', password: 'Demo1234' },
  { id: 'u4', nombre: 'Luis Herrera', correo: 'luis.herrera@siprox.com', password: 'Demo1234' },
  { id: 'u5', nombre: 'Sofía Martínez', correo: 'sofia.martinez@siprox.com', password: 'Demo1234' },
  { id: 'u6', nombre: 'Mateo López', correo: 'mateo.lopez@siprox.com', password: 'Demo1234' },
  { id: 'u7', nombre: 'Valeria Cruz', correo: 'valeria.cruz@siprox.com', password: 'Demo1234' },
  { id: 'u8', nombre: 'Daniel Flores', correo: 'daniel.flores@siprox.com', password: 'Demo1234' },
  { id: 'u9', nombre: 'Camila Vargas', correo: 'camila.vargas@siprox.com', password: 'Demo1234' },
  { id: 'u10', nombre: 'Javier Morales', correo: 'javier.morales@siprox.com', password: 'Demo1234' },
  { id: 'u11', nombre: 'Paula Reyes', correo: 'paula.reyes@siprox.com', password: 'Demo1234' },
  { id: 'u12', nombre: 'Andrés Navarro', correo: 'andres.navarro@siprox.com', password: 'Demo1234' },
];

let db;
let ui = { vista: 'login', id: null, tab: 'panel', flash: null, detalle: null };

const nuevoId = () => Math.random().toString(36).slice(2, 10);
const dia = (n, h = 9) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(h, 0, 0, 0); return d.toISOString(); };

function datosIniciales() {
  const diego = { id: 'u1', nombre: 'Diego', correo: 'diego@siprox.com', password: 'Demo1234' };
  const jorge = { id: 'u2', nombre: 'Jorge', correo: 'jorge@siprox.com', password: 'Demo1234' };
  const acts = [
    ['Definir requisitos', -20, -16, 'COMPLETADA', 'u2'], ['Diseñar base de datos', -15, -10, 'COMPLETADA', 'u1'],
    ['Definir criterios de validación', -14, -9, 'COMPLETADA', 'u2'], ['Diseñar interfaz', -12, -6, 'COMPLETADA', 'u2'],
    ['Implementar registro y login', -8, 2, 'EN_PROGRESO', 'u1'], ['Implementar panel', -3, 8, 'EN_PROGRESO', 'u1'],
    ['Probar autenticación', 3, 9, 'PENDIENTE', 'u2'], ['Implementar cronograma', 5, 14, 'PENDIENTE', 'u1'],
    ['Pruebas de carga', 12, 18, 'PENDIENTE', 'u2'], ['Entregar prototipo', -10, -2, 'PENDIENTE', 'u1'],
  ].map(([nombre, i, f, estado, resp]) => ({ id: nuevoId(), nombre, ini: dia(i), fin: dia(f, 18), estado, resp, detalle: '', historial: [] }));
  return {
    sesion: null, ultima: 0, usuarios: [diego, jorge, ...USUARIOS_EJEMPLO.map((u) => ({ ...u }))],
    entornos: [{
      id: 'e1', nombre: 'Equipo Desarrollo', descripcion: 'Espacio de trabajo del equipo', tipo: 'EMPRESARIAL',
      miembros: [{ userId: 'u1', rol: 'LIDER' }, { userId: 'u2', rol: 'MIEMBRO' }],
      proyectos: [{ id: 'p1', nombre: 'App móvil', ini: dia(-20), fin: dia(25), acts }],
    }],
  };
}
function cargar() {
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch { db = null; }
  if (!db) db = datosIniciales();
  let migrado = false;
  db.entornos.forEach((e) => e.miembros.forEach((m) => {
    if (m.rol === 'ADMIN') { m.rol = 'LIDER'; migrado = true; }
  }));
  USUARIOS_EJEMPLO.forEach((u) => {
    if (!db.usuarios.some((x) => x.id === u.id || x.correo === u.correo)) {
      db.usuarios.push({ ...u }); migrado = true;
    }
  });
  if (migrado) guardar();
}
function guardar() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* sin almacenamiento: sigue en memoria */ } }

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fecha = (iso) => new Date(iso).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
const fechaHora = (iso) => new Date(iso).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' });
const aInput = (iso) => { const d = new Date(iso); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
const usuario = (id) => db.usuarios.find((u) => u.id === id);
const yo = () => usuario(db.sesion);

function rango(ini, fin) {
  const i = new Date(ini), f = new Date(fin);
  if (isNaN(i) || isNaN(f)) return { error: 'Fechas inválidas' };
  if (f <= i) return { error: 'La fecha de fin debe ser posterior a la de inicio' };
  return { ini: i.toISOString(), fin: f.toISOString() };
}

const miEntornos = () => db.entornos.filter((e) => e.miembros.some((m) => m.userId === db.sesion));
const buscarProyecto = (id) => { for (const e of db.entornos) { const p = e.proyectos.find((x) => x.id === id); if (p) return { e, p }; } };
const buscarActividad = (id) => { for (const e of db.entornos) for (const p of e.proyectos) { const a = p.acts.find((x) => x.id === id); if (a) return { e, p, a }; } };
const nivel = (e) => { const m = e.miembros.find((x) => x.userId === db.sesion); return m ? NIVEL[m.rol] : -1; };
const miembrosProyecto = (e, p) => p.miembros || e.miembros.map((m) => m.userId);
const opcionesResponsables = (e, p) => `<option value="">Sin asignar</option>` + miembrosProyecto(e, p).map((id) => {
  const u = usuario(id);
  return `<option value="${esc(u.id)}">${esc(u.nombre)}</option>`;
}).join('');

// roles y permisos
function puede(accion, e, a) {
  const n = nivel(e), resp = !!a && a.resp === db.sesion;
  switch (accion) {
    case 'ver': return n >= 0;
    case 'crear': case 'agregar': case 'asignar': return n >= 1;
    case 'rol': return n >= 1;
    case 'editar': return n >= 1 || (n >= 0 && resp);
    case 'estado': return n >= 0 && resp;
    default: return false;
  }
}

// Registradora de avances para marcar = completadas / total. Vencida = fin pasado y no completada.
function calcularPanel(acts) {
  const por = { PENDIENTE: 0, EN_PROGRESO: 0, COMPLETADA: 0 };
  acts.forEach((a) => { por[a.estado]++; });
  const vencidas = acts.filter((a) => a.estado !== 'COMPLETADA' && new Date(a.fin) < new Date());
  const avance = acts.length ? Math.round((por.COMPLETADA / acts.length) * 100) : 0;
  return { total: acts.length, por, vencidas, avance };
}

function construirDetalle() {
  const d = ui.detalle;
  if (!d) return '';
  const e = db.entornos.find((x) => x.id === d.entornoId);
  if (!e) return '';
  const p = d.proyectoId ? e.proyectos.find((x) => x.id === d.proyectoId) : null;
  let titulo = '', filas = '';

  if (d.tipo === 'miembros') {
    const ids = p ? miembrosProyecto(e, p) : e.miembros.map((m) => m.userId);
    titulo = p ? `Miembros de ${p.nombre}` : `Miembros de ${e.nombre}`;
    filas = ids.map((id) => {
      const u = usuario(id);
      const m = e.miembros.find((x) => x.userId === id);
      return `<li><div><strong>${esc(u.nombre)}</strong><span>${esc(u.correo)}</span></div><span class="etiqueta">${m ? ROLES[m.rol] : 'Miembro'}</span></li>`;
    }).join('');
  } else {
    const tareas = p
      ? p.acts.map((a) => ({ a, p }))
      : e.proyectos.flatMap((proyecto) => proyecto.acts.map((a) => ({ a, p: proyecto })));
    const porTipo = {
      pendientes: ({ a }) => a.estado === 'PENDIENTE',
      progreso: ({ a }) => a.estado === 'EN_PROGRESO',
      completadas: ({ a }) => a.estado === 'COMPLETADA',
      vencidas: ({ a }) => a.estado !== 'COMPLETADA' && new Date(a.fin) < new Date(),
      todas: () => true,
    };
    const titulos = {
      pendientes: 'Tareas pendientes',
      progreso: 'Tareas en progreso',
      completadas: 'Tareas completadas',
      vencidas: 'Tareas vencidas',
      todas: 'Todas las tareas',
    };
    titulo = titulos[d.tipo] || 'Tareas';
    const seleccionadas = tareas.filter(porTipo[d.tipo] || porTipo.todas);
    filas = seleccionadas.map(({ a, p: proyecto }) => {
      const responsable = a.resp ? usuario(a.resp) : null;
      const puedeReagendar = d.tipo === 'vencidas' && puede('editar', e, a);
      const formularioReagendar = puedeReagendar ? `<details class="form-reagendar"${d.editandoId === a.id ? ' open' : ''}>
        <summary>Reagendar</summary>
        <form data-form="reagendar">
          <input type="hidden" name="actividadId" value="${esc(a.id)}">
          <label>Inicio<input name="ini" type="datetime-local" value="${aInput(a.ini)}" required></label>
          <label>Fin<input name="fin" type="datetime-local" value="${aInput(a.fin)}" required></label>
          <p class="error"></p><button>Guardar fechas</button>
        </form>
      </details>` : '';
      return `<li class="tarea-detalle">
        <div class="tarea-detalle-fila"><div><strong>${esc(a.nombre)}</strong><span>${responsable ? `Responsable: ${esc(responsable.nombre)} · ` : ''}Inicio: ${fecha(a.ini)} · Fin: ${fecha(a.fin)}</span></div>
          <span class="etiqueta est-${a.estado.toLowerCase()}">${ESTADOS[a.estado]}</span></div>
        ${formularioReagendar}
      </li>`;
    }).join('');
  }

  return `<div class="modal-fondo" data-cerrar-detalle>
    <section class="modal-detalle" role="dialog" aria-modal="true" aria-label="${esc(titulo)}">
      <header><h2>${esc(titulo)}</h2><button type="button" class="sec" data-cerrar-detalle aria-label="Cerrar">Cerrar</button></header>
      ${d.mensaje ? `<p class="aviso">${esc(d.mensaje)}</p>` : ''}
      ${filas ? `<ul class="lista-detalle">${filas}</ul>` : '<p class="suave">No hay elementos para mostrar.</p>'}
    </section>
  </div>`;
}

function agregarActividad(e, p, d) {
  if (!d.nombre.trim()) return 'Falta llenar campo';
  const r = rango(d.ini, d.fin); if (r.error) return r.error;
  const resp = d.resp || null;
  if (resp && !miembrosProyecto(e, p).includes(resp)) return 'El responsable debe pertenecer al equipo del proyecto';
  p.acts.push({
    id: nuevoId(), nombre: d.nombre.trim(), ini: r.ini, fin: r.fin, estado: 'PENDIENTE',
    resp, descripcion: (d.descripcion || '').trim(), detalle: '', historial: [],
  });
  return null;
}

function vistaLogin() {
  return `<div class="login">
    <span class="logo">SIPROX</span>
    <p class="suave" style="text-align:center">Planificación y control de proyectos</p>
    <form class="tarjeta" data-form="login"><h3>Iniciar sesión</h3>
      <label>Correo<input name="correo" type="email" value="diego@siprox.com" required></label>
      <label>Contraseña<input name="password" type="password" value="Demo1234" required></label>
      <p class="error"></p><button>Entrar</button></form>
    <form class="tarjeta" data-form="registro"><h3>Crear cuenta</h3>
      <label>Nombre<input name="nombre" required></label>
      <label>Correo<input name="correo" type="email" required></label>
      <label>Contraseña (8+ caracteres, una mayúscula y un número)<input name="password" type="password" required></label>
      <p class="error"></p><button class="sec">Registrarme</button></form></div>`;
}

function vistaEntornos() {
  const entornos = miEntornos();
  const opcionesMiembros = db.usuarios.filter((u) => u.id !== db.sesion)
    .map((u) => `<option value="${esc(u.id)}">${esc(u.nombre)} · ${esc(u.correo)}</option>`).join('');
  const filaMiembro = `<div class="miembro-inicial">
    <label>Miembro disponible<select name="miembroUsuario">
      <option value="">Selecciona un miembro</option>${opcionesMiembros}
    </select></label>
    <label>Rol<select name="miembroRol"><option value="MIEMBRO">Miembro</option><option value="LIDER">Líder</option></select></label>
    <button type="button" class="sec" data-miembro="quitar" aria-label="Quitar miembro">Quitar</button>
  </div>`;
  const ahora = Date.now();
  const proyectosActivos = entornos.flatMap((e) => e.proyectos
    .filter((p) => new Date(p.ini).getTime() <= ahora && new Date(p.fin).getTime() >= ahora)
    .map((p) => ({ e, p })));
  const lista = entornos.map((e) => {
    const m = e.miembros.find((x) => x.userId === db.sesion);
    return `<a class="tarjeta" data-go="entorno" data-id="${e.id}"><strong>${esc(e.nombre)}</strong>
      <span class="etiqueta">${e.tipo === 'PERSONAL' ? 'Personal' : 'Empresarial'}</span>
      <p class="suave">${esc(e.descripcion)}</p>
      <span class="peq">${e.proyectos.length} proyecto(s) · tu rol: ${ROLES[m.rol]}</span></a>`;
  }).join('') || '<p class="suave">Crea tu primer entorno para empezar.</p>';
  const listaActivos = proyectosActivos.map(({ e, p }) => {
    const resumen = calcularPanel(p.acts);
    return `<details class="proyecto-activo"><summary>
      <span class="proyecto-activo-titulo"><strong>${esc(p.nombre)}</strong><small>${esc(e.nombre)}</small></span>
      <span class="avance-activo">${resumen.avance}%</span>
      <span class="barra"><i style="width:${resumen.avance}%"></i></span>
    </summary>
    <div class="resumen-proyecto">
      <button type="button" class="dato-proyecto" data-detalle="pendientes" data-entorno="${e.id}" data-proyecto="${p.id}"><span>Tareas pendientes</span><strong>${resumen.por.PENDIENTE}</strong></button>
      <button type="button" class="dato-proyecto" data-detalle="progreso" data-entorno="${e.id}" data-proyecto="${p.id}"><span>Tareas en proceso</span><strong>${resumen.por.EN_PROGRESO}</strong></button>
      <button type="button" class="dato-proyecto" data-detalle="completadas" data-entorno="${e.id}" data-proyecto="${p.id}"><span>Tareas completadas</span><strong>${resumen.por.COMPLETADA}</strong></button>
      <button type="button" class="dato-proyecto" data-detalle="miembros" data-entorno="${e.id}" data-proyecto="${p.id}"><span>Miembros</span><strong>${miembrosProyecto(e, p).length}</strong></button>
      <button type="button" class="dato-proyecto${resumen.vencidas.length ? ' dato-alerta' : ''}" data-detalle="vencidas" data-entorno="${e.id}" data-proyecto="${p.id}"><span>Tareas vencidas</span><strong>${resumen.vencidas.length}</strong></button>
    </div>
    <a class="enlace-proyecto" data-go="proyecto" data-id="${p.id}">Abrir proyecto</a>
    </details>`;
  }).join('') || '<p class="suave peq">No hay proyectos dentro de su periodo activo.</p>';
  return `<h1>Mis entornos de trabajo</h1>
    <p class="suave">Crea espacios de trabajo y consulta el progreso de tus equipos.</p>
    <div class="dashboard-entornos">
      <section>
        <form class="tarjeta form-entorno" data-form="entorno"><h2>Crear un entorno</h2>
          <p class="suave peq">Define el espacio de trabajo para organizar personas y proyectos.</p>
          <label>Nombre del entorno<input name="nombre" placeholder="Ej. Equipo de producto" required></label>
          <label>Descripción<textarea name="descripcion" rows="3" placeholder="¿Para qué se utilizará este entorno?" required></textarea></label>
          <label>Tipo de entorno<select name="tipo"><option value="PERSONAL">Personal</option><option value="EMPRESARIAL">Empresarial</option></select></label>
          <div class="miembros-iniciales">
            <h3>Agregar miembros</h3>
            <p class="suave peq">Opcional. Selecciona usuarios disponibles y asigna un rol a cada uno.</p>
            ${filaMiembro}
            <template data-plantilla-miembro>${filaMiembro}</template>
          </div>
          <button type="button" class="sec agregar-miembro" data-miembro="agregar">+ Agregar otro miembro</button>
          <p class="error"></p><button>Crear entorno</button>
        </form>
      </section>
          <aside class="lateral-entornos">
            <section class="dashboard-progreso">
              <h2>Progreso general</h2>
              <p class="suave peq">Selecciona un proyecto en curso para consultar su resumen.</p>
              ${listaActivos}
            </section>
            <section class="lista-entornos"><h2>Tus entornos</h2>${lista}</section>
      </aside>
    </div>`;
}

function vistaEntorno() {
  const e = db.entornos.find((x) => x.id === ui.id);
  const acts = e.proyectos.flatMap((p) => p.acts.map((a) => ({ p, a })));
  const panel = calcularPanel(acts.map(({ a }) => a));
  const proyectos = e.proyectos.map((p) => {
    const pn = calcularPanel(p.acts);
    return `<article class="tarjeta proyecto-card"><div class="fila-proyecto"><div>
      <a data-go="proyecto" data-id="${p.id}"><strong>${esc(p.nombre)}</strong></a>
      <p class="suave peq">${fecha(p.ini)} → ${fecha(p.fin)} · ${miembrosProyecto(e, p).length} miembro(s)</p></div>
      <span class="etiqueta">${pn.avance}% completado</span></div>
      ${p.acts.length ? `<ul class="lista-actividades">${p.acts.map((a) => `<li><a data-go="actividad" data-id="${a.id}">${esc(a.nombre)}</a>
        <span class="etiqueta est-${a.estado.toLowerCase()}">${ESTADOS[a.estado]}</span></li>`).join('')}</ul>` : '<p class="suave peq">Sin actividades</p>'}
    </article>`;
  }).join('') || '<p class="suave">Aún no hay proyectos.</p>';
  const filas = e.miembros.map((m) => {
    const u = usuario(m.userId);
    const rol = puede('rol', e)
      ? `<select data-change="rol" data-uid="${u.id}">${Object.entries(ROLES).map(([k, v]) => `<option value="${k}"${k === m.rol ? ' selected' : ''}>${v}</option>`).join('')}</select>`
      : ROLES[m.rol];
    return `<tr><td>${esc(u.nombre)}</td><td>${esc(u.correo)}</td><td>${rol}</td></tr>`;
  }).join('');
  const opcionesMiembros = e.miembros.map((m) => {
    const u = usuario(m.userId);
    return `<option value="${u.id}">${esc(u.nombre)} · ${esc(u.correo)}</option>`;
  }).join('');
  const opcionesMiembrosEquipo = e.miembros.map((m) => {
    const u = usuario(m.userId);
    const seleccionado = e.proyectos.length && miembrosProyecto(e, e.proyectos[0]).includes(u.id);
    return `<option value="${u.id}"${seleccionado ? ' selected' : ''}>${esc(u.nombre)} · ${esc(u.correo)}</option>`;
  }).join('');
  const opcionesProyectos = e.proyectos.map((p) => `<option value="${p.id}">${esc(p.nombre)}</option>`).join('');
  const opcionesResponsablesIniciales = e.proyectos.length ? opcionesResponsables(e, e.proyectos[0]) : '<option value="">Sin asignar</option>';
  const puedeCrear = puede('crear', e), puedeAgregar = puede('agregar', e);
  const formulario = puedeCrear || puedeAgregar ? `<form class="tarjeta form-gestion" data-form="gestion">
    <h3>Gestión de recursos</h3>
    <label>¿Qué deseas hacer?<select name="accion" data-change="gestion-tipo">
      ${puedeCrear ? '<option value="proyecto">Crear proyecto</option>' : ''}
      ${puedeAgregar ? '<option value="miembro">Agregar miembro al entorno</option>' : ''}
      ${puedeCrear && e.proyectos.length ? '<option value="actividad">Agregar actividad a un proyecto</option><option value="equipo">Editar equipo de un proyecto</option>' : ''}
    </select></label>
    ${puedeCrear ? `<div data-campos="proyecto">
      <label>Nombre del proyecto<input name="nombre" required></label>
      <label>Inicio<input name="ini" type="datetime-local" required></label>
      <label>Fin<input name="fin" type="datetime-local" required></label>
      <label>Miembros del proyecto<select name="miembros" multiple size="4">${opcionesMiembros}</select></label>
      <p class="suave peq">Puedes elegir a los miembros del entorno que participarán. La selección se limpia al crear cada proyecto.</p>
    </div>` : ''}
    ${puedeAgregar ? `<div data-campos="miembro" hidden>
      <label>Correo de un usuario registrado<input name="correo" type="email" required disabled></label>
      <label>Rol<select name="rol" disabled><option value="MIEMBRO">Miembro</option><option value="LIDER">Líder</option></select></label>
    </div>` : ''}
    ${puedeCrear && e.proyectos.length ? `<div data-campos="actividad" hidden>
      <label>Proyecto<select name="proyectoId" data-change="actividad-proyecto" required disabled>${opcionesProyectos}</select></label>
      <label>Nombre de la actividad<input name="nombre" required disabled></label>
      <label>Descripción<textarea name="descripcion" rows="3" placeholder="Describe brevemente la actividad…" disabled></textarea></label>
      <label>Miembro responsable<select name="resp" disabled>${opcionesResponsablesIniciales}</select></label>
      <label>Inicio<input name="ini" type="datetime-local" required disabled></label>
      <label>Fin<input name="fin" type="datetime-local" required disabled></label>
    </div><div data-campos="equipo" hidden>
      <label>Proyecto<select name="equipoProyectoId" data-change="equipo-proyecto" required disabled>${opcionesProyectos}</select></label>
      <label>Miembros del proyecto<select name="equipoMiembros" multiple size="4" disabled>${opcionesMiembrosEquipo}</select></label>
    </div>` : ''}
    <p class="error"></p><button>Guardar</button>
  </form>` : '';
  const panelRecursos = `<aside class="panel-recursos"><h2>Recursos</h2>
    <button type="button" class="recurso" data-detalle="miembros" data-entorno="${e.id}"><span>Miembros del entorno</span><strong>${e.miembros.length}</strong></button>
    <div class="recurso"><span>Proyectos</span><strong>${e.proyectos.length}</strong></div>
    <button type="button" class="recurso" data-detalle="todas" data-entorno="${e.id}"><span>Actividades</span><strong>${panel.total}</strong></button>
    <button type="button" class="recurso" data-detalle="pendientes" data-entorno="${e.id}"><span>Pendientes</span><strong>${panel.por.PENDIENTE}</strong></button>
    <button type="button" class="recurso" data-detalle="progreso" data-entorno="${e.id}"><span>En progreso</span><strong>${panel.por.EN_PROGRESO}</strong></button>
    <button type="button" class="recurso" data-detalle="completadas" data-entorno="${e.id}"><span>Completadas</span><strong>${panel.por.COMPLETADA}</strong></button>
    <button type="button" class="recurso${panel.vencidas.length ? ' recurso-alerta' : ''}" data-detalle="vencidas" data-entorno="${e.id}"><span>Vencidas</span><strong>${panel.vencidas.length}</strong></button>
  </aside>`;
  return `<h1>${esc(e.nombre)} <span class="etiqueta">${e.tipo === 'PERSONAL' ? 'Personal' : 'Empresarial'}</span></h1>
    <p class="suave">${esc(e.descripcion)}</p>
    <div class="workspace"><section>${formulario}<h2>Proyectos y actividades</h2>${proyectos}
      <h2>Miembros del entorno</h2><div class="scroll"><table><thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th></tr></thead><tbody>${filas}</tbody></table></div>
      <p class="error" data-err="rol"></p></section>${panelRecursos}</div>`;
}

function vistaProyecto() {
  const { e, p } = buscarProyecto(ui.id);
  const pn = calcularPanel(p.acts);
  const acts = [...p.acts].sort((a, b) => new Date(a.ini) - new Date(b.ini));
  const opcionesResp = opcionesResponsables(e, p);
  const panel = `<div class="resumen">
      <div class="tarjeta"><span>Avance</span><strong>${pn.avance} %</strong><div class="barra"><i style="width:${pn.avance}%"></i></div></div>
      <button type="button" class="tarjeta resumen-boton" data-detalle="pendientes" data-entorno="${e.id}" data-proyecto="${p.id}"><span>Pendientes</span><strong>${pn.por.PENDIENTE}</strong></button>
      <button type="button" class="tarjeta resumen-boton" data-detalle="progreso" data-entorno="${e.id}" data-proyecto="${p.id}"><span>En progreso</span><strong>${pn.por.EN_PROGRESO}</strong></button>
      <button type="button" class="tarjeta resumen-boton" data-detalle="completadas" data-entorno="${e.id}" data-proyecto="${p.id}"><span>Completadas</span><strong>${pn.por.COMPLETADA}</strong></button>
      <button type="button" class="tarjeta resumen-boton${pn.vencidas.length ? ' alerta' : ''}" data-detalle="vencidas" data-entorno="${e.id}" data-proyecto="${p.id}"><span>Vencidas</span><strong>${pn.vencidas.length}</strong></button>
      <button type="button" class="tarjeta resumen-boton" data-detalle="miembros" data-entorno="${e.id}" data-proyecto="${p.id}"><span>Miembros</span><strong>${miembrosProyecto(e, p).length}</strong></button></div>
    ${pn.total === 0 ? '<p class="suave">Aún no hay actividades en este proyecto.</p>' : ''}
    <h2>Actividades</h2><div class="scroll"><table><thead><tr><th>Actividad</th><th>Responsable</th><th>Fin</th><th>Estado</th></tr></thead><tbody>
    ${acts.map((a) => `<tr><td><a data-go="actividad" data-id="${a.id}">${esc(a.nombre)}</a></td><td>${a.resp ? esc(usuario(a.resp).nombre) : '—'}</td>
      <td>${fecha(a.fin)}</td><td><span class="etiqueta est-${a.estado.toLowerCase()}">${ESTADOS[a.estado]}</span></td></tr>`).join('')}</tbody></table></div>`;
  const formActividad = puede('crear', e) ? `<form class="tarjeta" data-form="actividad"><h3>Nueva actividad</h3>
    <label>Nombre<input name="nombre" required></label>
    <label>Descripción<textarea name="descripcion" rows="3" placeholder="Describe brevemente la actividad…"></textarea></label>
    <label>Miembro responsable<select name="resp">${opcionesResp}</select></label>
    <label>Inicio<input name="ini" type="datetime-local" required></label>
    <label>Fin<input name="fin" type="datetime-local" required></label>
    <p class="error"></p><button>Agregar al proyecto</button></form>` : '';
  return `<p><a data-go="entorno" data-id="${e.id}">← ${esc(e.nombre)}</a></p><h1>${esc(p.nombre)}</h1>
    <p class="suave">${fecha(p.ini)} → ${fecha(p.fin)}</p>
    <div class="tabs"><button data-tab="panel" class="${ui.tab === 'panel' ? 'activa' : ''}">Panel de monitoreo</button>
    <button data-tab="cronograma" class="${ui.tab === 'cronograma' ? 'activa' : ''}">Cronograma</button></div>
    ${ui.tab === 'panel' ? panel : cronograma(acts)}${formActividad}`;
}

function cronograma(acts) {
  if (!acts.length) return '<p class="suave">No hay actividades en el cronograma.</p>';
  const t = (x) => new Date(x).getTime(), hoy = Date.now();
  const ini = Math.min(...acts.map((a) => t(a.ini))), fin = Math.max(...acts.map((a) => t(a.fin)));
  const total = Math.max(fin - ini, 86400000);
  const marcas = [0, 25, 50, 75, 100].map((p) => `<span style="left:${p}%">${fecha(ini + total * p / 100)}</span>`).join('');
  const filas = acts.map((a) => {
    const s = t(a.ini), f = t(a.fin), vencida = a.estado !== 'COMPLETADA' && f < hoy;
    return `<div class="tl-fila"><div class="tl-nombre"><a data-go="actividad" data-id="${a.id}">${esc(a.nombre)}</a></div><div class="tl-pista">
      <a data-go="actividad" data-id="${a.id}" class="tl-barra ${a.estado.toLowerCase()}${vencida ? ' vencida' : ''}"
      style="left:${(s - ini) / total * 100}%;width:${Math.max((f - s) / total * 100, 1.5)}%" title="${ESTADOS[a.estado]}"></a>
      ${hoy >= ini && hoy <= fin ? `<span class="tl-hoy" style="left:${(hoy - ini) / total * 100}%"></span>` : ''}</div></div>`;
  }).join('');
  return `<div class="scroll"><div class="tl-fila tl-cab"><div class="tl-nombre">Actividad</div><div class="tl-pista">${marcas}</div></div>${filas}</div>
    <p class="suave peq">Gris: pendiente · Azul: en progreso · Verde: completada · Rojo: vencida · Línea roja: hoy</p>`;
}

function vistaActividad() {
  const { e, p, a } = buscarActividad(ui.id);
  const editar = puede('editar', e, a);
  const descripcion = a.descripcion ? `<p class="suave">${esc(a.descripcion)}</p>` : '';
  const opcionesResp = `<option value="">Sin asignar</option>` + miembrosProyecto(e, p).map((id) => {
    const u = usuario(id);
    return `<option value="${u.id}"${u.id === a.resp ? ' selected' : ''}>${esc(u.nombre)}</option>`;
  }).join('');
  const historial = a.historial.length
    ? `<div class="scroll"><table><thead><tr><th>Fechas anteriores</th><th>Cambio</th></tr></thead><tbody>${a.historial.map((h) =>
        `<tr><td>${fecha(h.ini)} → ${fecha(h.fin)}</td><td>${fechaHora(h.cambio)}</td></tr>`).join('')}</tbody></table></div>`
    : '<p class="suave peq">Sin cambios de fecha.</p>';
  return `<p><a data-go="proyecto" data-id="${p.id}">← ${esc(p.nombre)}</a></p><h1>${esc(a.nombre)}</h1>
    ${descripcion}
    <p class="suave">${fecha(a.ini)} → ${fecha(a.fin)}</p>
    <div class="dos"><section>
      <div class="tarjeta"><h3>Estado y responsable</h3>
        <label>Estado<select data-change="estado" ${puede('estado', e, a) ? '' : 'disabled'}>
          ${Object.entries(ESTADOS).map(([k, v]) => `<option value="${k}"${k === a.estado ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
        ${puede('estado', e, a) ? '' : '<p class="suave peq">Solo el responsable puede cambiar el estado.</p>'}
        <label>Responsable<select data-change="resp" ${puede('asignar', e) ? '' : 'disabled'}>${opcionesResp}</select></label></div>
      <form class="tarjeta" data-form="fechas"><h3>Fechas</h3>
        <label>Inicio<input name="ini" type="datetime-local" value="${aInput(a.ini)}" ${editar ? '' : 'disabled'}></label>
        <label>Fin<input name="fin" type="datetime-local" value="${aInput(a.fin)}" ${editar ? '' : 'disabled'}></label>
        <p class="error"></p>${editar ? '<button>Guardar fechas</button>' : ''}
        <h3 style="margin-top:1rem">Historial de fechas</h3>${historial}</form></section>
    <section><form class="tarjeta" data-form="detalle"><h3>Detalles técnicos</h3>
      <textarea name="detalle" rows="10" placeholder="Decisiones, notas…" ${editar ? '' : 'disabled'}>${esc(a.detalle)}</textarea>
      <p class="error"></p>${editar ? '<button>Guardar</button>' : ''}</form></section></div>`;
}

function render() {
  if (db.sesion && Date.now() - db.ultima > SESION_MIN * 60000) { db.sesion = null; ui = { vista: 'login', tab: 'panel' }; ui.flash = 'La sesión expiró por inactividad'; }
  if (!db.sesion) ui.vista = 'login';
  let html;
  if (ui.vista === 'login') html = vistaLogin();
  else {
    // Acceso solo a lo propio: si el recurso no pertenece a un entorno del usuario, se vuelve al inicio
    const ctx = ui.vista === 'entorno' ? { e: db.entornos.find((x) => x.id === ui.id) } : ui.vista === 'proyecto' ? buscarProyecto(ui.id) : ui.vista === 'actividad' ? buscarActividad(ui.id) : {};
    if (ui.vista !== 'entornos' && (!ctx || !ctx.e || !puede('ver', ctx.e))) ui = { ...ui, vista: 'entornos' };
    const cuerpo = { entornos: vistaEntornos, entorno: vistaEntorno, proyecto: vistaProyecto, actividad: vistaActividad }[ui.vista]();
    html = `<header class="topbar"><span class="logo" data-go="entornos">SIPROX</span><span class="espacio"></span>
      <span>${esc(yo().nombre)}</span><button class="sec" data-accion="salir">Cerrar sesión</button></header>
      <main>${ui.flash ? `<p class="aviso">${esc(ui.flash)}</p>` : ''}${cuerpo}
      <p class="suave peq" style="margin-top:2rem">Demo: los datos se guardan solo en este navegador. <a data-accion="reiniciar">Reiniciar datos de ejemplo</a></p></main>`;
  }
  if (ui.vista === 'login' && ui.flash) html = html.replace('<div class="login">', `<div class="login"><p class="aviso">${esc(ui.flash)}</p>`);
  ui.flash = null;
  document.getElementById('app').innerHTML = html;
  if (ui.detalle) document.getElementById('app').insertAdjacentHTML('beforeend', construirDetalle());
}

/* ---------- Acciones ---------- */
const ir = (vista, id) => { ui.vista = vista; ui.id = id || null; ui.tab = 'panel'; render(); window.scrollTo(0, 0); };
function tocar() { db.ultima = Date.now(); }
function hecho(texto) { tocar(); guardar(); ui.flash = texto || null; render(); }

// Cada manejador devuelve un mensaje de error (texto) o null si todo salió bien.
const formularios = {
  login(d) {
    const u = db.usuarios.find((x) => x.correo === d.correo.trim().toLowerCase());
    if (!u || u.password !== d.password) return 'Credenciales incorrectas';
    db.sesion = u.id; tocar(); guardar(); ir('entornos');
  },
  registro(d) {
    const nombre = d.nombre.trim(), correo = d.correo.trim().toLowerCase();
    if (!nombre || !correo || !d.password) return 'Falta llenar campo';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return 'El correo no es válido';
    if (d.password.length < 8 || !/[A-Z]/.test(d.password) || !/[0-9]/.test(d.password)) return 'La contraseña debe tener 8+ caracteres, una mayúscula y un número';
    if (db.usuarios.some((u) => u.correo === correo)) return 'Este correo ya está registrado';
    const u = { id: nuevoId(), nombre, correo, password: d.password }; // demo: en la app real se guarda cifrada (bcrypt)
    db.usuarios.push(u); db.sesion = u.id; tocar(); guardar(); ir('entornos');
  },
  entorno(d) {
    if (!d.nombre.trim() || !d.descripcion.trim()) return 'Falta llenar campo';
    const usuarios = d.miembroUsuarios || [], roles = d.miembroRoles || [];
    const miembros = [{ userId: db.sesion, rol: 'LIDER' }];
    const vistos = new Set([db.sesion]);
    for (let i = 0; i < usuarios.length; i++) {
      const userId = usuarios[i];
      if (!userId) continue;
      const u = db.usuarios.find((x) => x.id === userId);
      if (!u || u.id === db.sesion) return `Selecciona un miembro disponible válido (${i + 1})`;
      if (vistos.has(u.id)) return `${u.correo} aparece más de una vez o ya pertenece al entorno`;
      const rol = roles[i] || 'MIEMBRO';
      if (!Object.prototype.hasOwnProperty.call(ROLES, rol)) return `El rol del miembro ${i + 1} no es válido`;
      vistos.add(u.id);
      miembros.push({ userId: u.id, rol });
    }
    const e = { id: nuevoId(), nombre: d.nombre.trim(), descripcion: d.descripcion.trim(), tipo: d.tipo, miembros, proyectos: [] };
    db.entornos.push(e); tocar(); guardar(); ir('entorno', e.id);
  },
  actividad(d) {
    const { e, p } = buscarProyecto(ui.id);
    if (!puede('crear', e)) return 'No tienes permisos para realizar esta acción';
    const error = agregarActividad(e, p, d);
    if (error) return error;
    hecho('Actividad creada');
  },
  gestion(d) {
    const e = db.entornos.find((x) => x.id === ui.id);
    if (d.accion === 'proyecto') {
      if (!puede('crear', e)) return 'No tienes permisos para realizar esta acción';
      if (!d.nombre.trim()) return 'Falta llenar campo';
      const r = rango(d.ini, d.fin); if (r.error) return r.error;
      const miembros = d.miembros.filter((id) => e.miembros.some((m) => m.userId === id));
      e.proyectos.push({ id: nuevoId(), nombre: d.nombre.trim(), ini: r.ini, fin: r.fin, miembros, acts: [] });
      hecho('Proyecto creado');
    } else if (d.accion === 'miembro') {
      if (!puede('agregar', e)) return 'No tienes permisos para realizar esta acción';
      const u = db.usuarios.find((x) => x.correo === d.correo.trim().toLowerCase());
      if (!u) return 'No existe un usuario con ese correo';
      if (e.miembros.some((m) => m.userId === u.id)) return 'El usuario ya es miembro del entorno';
      e.miembros.push({ userId: u.id, rol: d.rol }); hecho('Miembro agregado');
    } else if (d.accion === 'actividad') {
      if (!puede('crear', e)) return 'No tienes permisos para realizar esta acción';
      const p = e.proyectos.find((x) => x.id === d.proyectoId);
      if (!p) return 'Selecciona un proyecto válido';
      const error = agregarActividad(e, p, d);
      if (error) return error;
      hecho('Actividad creada');
    } else if (d.accion === 'equipo') {
      if (!puede('crear', e)) return 'No tienes permisos para realizar esta acción';
      const p = e.proyectos.find((x) => x.id === d.equipoProyectoId);
      if (!p) return 'Selecciona un proyecto válido';
      const miembros = d.equipoMiembros.filter((id) => e.miembros.some((m) => m.userId === id));
      if (p.acts.some((a) => a.resp && !miembros.includes(a.resp))) {
        return 'No se puede quitar a un miembro que tiene actividades asignadas';
      }
      p.miembros = miembros;
      hecho('Equipo del proyecto actualizado');
    } else {
      return 'Selecciona una acción válida';
    }
  },
  fechas(d) {
    const { e, a } = buscarActividad(ui.id);
    if (!puede('editar', e, a)) return 'No tienes permisos para realizar esta acción';
    const r = rango(d.ini, d.fin); if (r.error) return r.error;
    a.historial.unshift({ ini: a.ini, fin: a.fin, cambio: new Date().toISOString() }); // se conservan las fechas anteriores
    a.ini = r.ini; a.fin = r.fin; hecho('Fechas actualizadas');
  },
  detalle(d) {
    const { e, a } = buscarActividad(ui.id);
    if (!puede('editar', e, a)) return 'No tienes permisos para realizar esta acción';
    a.detalle = d.detalle; hecho('Detalle guardado');
  },
  reagendar(d) {
    const ctx = buscarActividad(d.actividadId);
    if (!ctx) return 'No se encontró la tarea que deseas reagendar';
    const { e, a } = ctx;
    if (a.estado === 'COMPLETADA' || new Date(a.fin) >= new Date()) {
      return 'Solo se pueden reagendar tareas vencidas';
    }
    if (!puede('editar', e, a)) return 'No tienes permisos para reagendar esta tarea';
    const r = rango(d.ini, d.fin); if (r.error) return r.error;
    if (!Array.isArray(a.historial)) a.historial = [];
    a.historial.unshift({ ini: a.ini, fin: a.fin, cambio: new Date().toISOString() });
    a.ini = r.ini;
    a.fin = r.fin;
    if (ui.detalle) {
      ui.detalle.editandoId = a.id;
      ui.detalle.mensaje = 'Tarea reagendada correctamente';
    }
    tocar();
    guardar();
    render();
  },
};

document.addEventListener('submit', (ev) => {
  const f = ev.target.closest('form[data-form]'); if (!f) return;
  ev.preventDefault();
  const datos = new FormData(f);
  const valores = Object.fromEntries(datos);
  if (f.dataset.form === 'entorno') {
    valores.miembroUsuarios = datos.getAll('miembroUsuario');
    valores.miembroRoles = datos.getAll('miembroRol');
  }
  if (f.dataset.form === 'gestion') {
    valores.miembros = datos.getAll('miembros');
    valores.equipoMiembros = datos.getAll('equipoMiembros');
  }
  const error = formularios[f.dataset.form](valores);
  const caja = f.querySelector('.error'); if (caja) caja.textContent = error || '';
});

document.addEventListener('change', (ev) => {
  const s = ev.target.closest('select[data-change]'); if (!s) return;
  const tipo = s.dataset.change;
  if (tipo === 'gestion-tipo') {
    const f = s.closest('form');
    f.querySelectorAll('[data-campos]').forEach((grupo) => {
      const activo = grupo.dataset.campos === s.value;
      grupo.hidden = !activo;
      grupo.querySelectorAll('input,select,textarea').forEach((campo) => { campo.disabled = !activo; });
    });
  } else if (tipo === 'equipo-proyecto') {
    const f = s.closest('form');
    const equipo = f.querySelector('[name="equipoMiembros"]');
    const { p } = buscarProyecto(s.value);
    if (p) {
      const e = db.entornos.find((x) => x.id === ui.id);
      const seleccionados = miembrosProyecto(e, p);
      Array.from(equipo.options).forEach((opcion) => { opcion.selected = seleccionados.includes(opcion.value); });
    }
  } else if (tipo === 'actividad-proyecto') {
    const e = db.entornos.find((x) => x.id === ui.id);
    const p = e.proyectos.find((x) => x.id === s.value);
    const responsable = s.closest('form').querySelector('[name="resp"]');
    responsable.innerHTML = p ? opcionesResponsables(e, p) : '<option value="">Sin asignar</option>';
  } else if (tipo === 'rol') {
    const e = db.entornos.find((x) => x.id === ui.id);
    const m = e.miembros.find((x) => x.userId === s.dataset.uid);
    if (!puede('rol', e)) return;
    if (m.rol === 'LIDER' && s.value !== 'LIDER' && e.miembros.filter((x) => x.rol === 'LIDER').length <= 1) {
      render(); document.querySelector('[data-err="rol"]').textContent = 'El entorno debe conservar al menos un líder'; return;
    }
    m.rol = s.value; hecho('Rol actualizado');
  } else {
    const { e, a } = buscarActividad(ui.id);
    if (tipo === 'estado' && puede('estado', e, a)) { a.estado = s.value; hecho('Estado actualizado'); }
    if (tipo === 'resp' && puede('asignar', e) && s.value) { a.resp = s.value; hecho('Responsable asignado'); }
  }
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && ui.detalle) {
    ui.detalle = null;
    render();
  }
});

document.addEventListener('click', (ev) => {
  if (ev.target.matches('.modal-fondo') || ev.target.closest('button[data-cerrar-detalle]')) {
    ui.detalle = null;
    render();
    return;
  }
  const detalle = ev.target.closest('[data-detalle]');
  if (detalle) {
    ui.detalle = {
      tipo: detalle.dataset.detalle,
      entornoId: detalle.dataset.entorno,
      proyectoId: detalle.dataset.proyecto || null,
    };
    render();
    return;
  }
  const t = ev.target.closest('[data-go],[data-tab],[data-accion],[data-miembro]'); if (!t) return;
  ev.preventDefault();
  if (t.dataset.go) ir(t.dataset.go, t.dataset.id);
  else if (t.dataset.tab) { ui.tab = t.dataset.tab; render(); }
  else if (t.dataset.miembro === 'agregar') {
    const contenedor = t.closest('form').querySelector('.miembros-iniciales');
    const fila = contenedor.querySelector('template[data-plantilla-miembro]').content.firstElementChild.cloneNode(true);
    contenedor.insertBefore(fila, contenedor.querySelector('template[data-plantilla-miembro]'));
  } else if (t.dataset.miembro === 'quitar') t.closest('.miembro-inicial').remove();
  else if (t.dataset.accion === 'salir') { db.sesion = null; guardar(); ui = { vista: 'login', tab: 'panel' }; render(); }
  else if (t.dataset.accion === 'reiniciar') { db = datosIniciales(); guardar(); ui = { vista: 'login', tab: 'panel', flash: 'Datos de ejemplo restaurados' }; render(); }
});

cargar();
if (db.sesion) ui.vista = 'entornos';
render();
