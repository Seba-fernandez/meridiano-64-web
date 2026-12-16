// Panel administrador sencillo.
// - Sin Supabase (.env vacío): modo local. Los cambios quedan en este navegador,
//   se ven con "Vista previa" y se publican exportando content.json al repo.
// - Con Supabase: login con link mágico, guarda en la tabla "sitio" y
//   (opcional) dispara el deploy hook de Vercel para regenerar el sitio.
import '@fontsource-variable/archivo/wdth.css';
import '../styles/tokens.css';
import './admin.css';
import original from '../data/content.json';

const SB_URL = import.meta.env.VITE_SUPABASE_URL;
const SB_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const LS = 'meridiano:contenido';
const conSupabase = Boolean(SB_URL && SB_KEY);
const $ = (s, r = document) => r.querySelector(s);

// Etiquetas legibles para las claves del JSON
const ETIQUETAS = {
  estudio: 'Datos del estudio', hero: 'Portada', manifiesto: 'Manifiesto', proceso: 'Proceso', obras: 'Obras',
  en_obra: 'En obra', servicios: 'Servicios', preguntas: 'Preguntas frecuentes', numeros: 'Números',
  testimonios: 'Testimonios', seo: 'SEO y metadatos',
  nombre: 'Nombre', firma: 'Frase de marca', zona: 'Zona', telefono: 'Teléfono', whatsapp: 'WhatsApp (solo números, con 549)',
  email: 'Mail', direccion: 'Dirección', horario: 'Horario', instagram: 'Instagram', coordenadas: 'Coordenadas',
  titulo: 'Título', bajada: 'Bajada', cta: 'Texto del botón', cta_secundario: 'Texto del link secundario', texto: 'Texto',
  anio: 'Año', coord: 'Coordenadas', tipologia: 'Tipología', m2: 'Superficie (m²)', unidades: 'Unidades', estado: 'Estado',
  foto: 'Foto', resumen: 'Resumen', ejemplo: 'Es contenido de ejemplo (marcar hasta confirmar)', placeholder: 'Datos provisorios',
  etapas: 'Etapas', etapa_actual: 'Etapa actual (0 = primera)', entrega: 'Entrega estimada', unidades_disponibles: 'Unidades disponibles',
  q: 'Pregunta', a: 'Respuesta', valor: 'Valor', sufijo: 'Sufijo', rol: 'Rol o relación con la obra', descripcion: 'Descripción (150 a 160 caracteres)',
  url: 'Dominio', id: 'Identificador',
};
const FOTOS = ['obra-terrazas', 'obra-colinas', 'obra-solares', 'obra-nativa', 'obra-quebrada', 'obra-solares-ch', 'en-obra', 'detalle-ladrillo', 'interior'];
const OCULTOS = new Set(['_nota']);

let contenido;
let token = null;
let tabActiva = 'estudio';

/* ------------------------------------------------------------ datos */
async function cargar() {
  if (conSupabase && token) {
    const r = await fetch(`${SB_URL}/rest/v1/sitio?id=eq.1&select=data`, { headers: headers() });
    const [fila] = await r.json();
    return fila?.data ? { ...structuredClone(original), ...fila.data } : structuredClone(original);
  }
  try { return JSON.parse(localStorage.getItem(LS)) || structuredClone(original); } catch { return structuredClone(original); }
}
function headers() {
  return { apikey: SB_KEY, Authorization: `Bearer ${token || SB_KEY}`, 'Content-Type': 'application/json' };
}
async function guardar() {
  localStorage.setItem(LS, JSON.stringify(contenido)); // siempre, para la vista previa
  if (conSupabase && token) {
    const r = await fetch(`${SB_URL}/rest/v1/sitio`, {
      method: 'POST', headers: { ...headers(), Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({ id: 1, data: contenido, actualizado: new Date().toISOString() }),
    });
    if (!r.ok) throw new Error('No se pudo guardar en Supabase');
    // El deploy hook vive en el servidor (api/redeploy.js), nunca en el navegador.
    let regenera = false;
    try {
      const d = await fetch('/api/redeploy', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
      regenera = d.ok;
    } catch { /* sin función o sin red: se guardó igual */ }
    toast(regenera ? 'Guardado. El sitio se actualiza en un minuto.' : 'Guardado en Supabase.');
  } else {
    toast('Guardado en este navegador. Abrí la vista previa o exportá el JSON para publicarlo.');
  }
}

/* ------------------------------------------------------------ editor genérico */
function etiqueta(k) { return ETIQUETAS[k] || k.replace(/_/g, ' '); }

function campo(obj, clave, ruta) {
  const v = obj[clave];
  const id = `c-${ruta.join('-')}`;
  const wrap = document.createElement('div');
  wrap.className = 'adm-campo';
  const set = (nv) => { obj[clave] = nv; marcarSucio(); };

  if (typeof v === 'boolean') {
    wrap.classList.add('adm-check');
    wrap.innerHTML = `<input type="checkbox" id="${id}" ${v ? 'checked' : ''}><label for="${id}">${etiqueta(clave)}</label>`;
    $('input', wrap).addEventListener('change', (e) => set(e.target.checked));
  } else if (typeof v === 'number') {
    wrap.innerHTML = `<label for="${id}">${etiqueta(clave)}</label><input type="number" id="${id}" value="${v}">`;
    $('input', wrap).addEventListener('input', (e) => set(Number(e.target.value)));
  } else if (clave === 'foto' || clave === 'obra') {
    wrap.innerHTML = `<label for="${id}">${etiqueta('foto')}</label><select id="${id}">${FOTOS.map((f) => `<option ${f === v ? 'selected' : ''}>${f}</option>`).join('')}</select>
      <img class="adm-thumb" alt="" src="/img/${v}-480.webp">`;
    $('select', wrap).addEventListener('change', (e) => { set(e.target.value); $('img', wrap).src = `/img/${e.target.value}-480.webp`; });
  } else if (typeof v === 'string') {
    const largo = v.length > 70 || ['texto', 'resumen', 'a', 'bajada', 'descripcion'].includes(clave) || clave === 'manifiesto';
    wrap.innerHTML = `<label for="${id}">${etiqueta(clave)}</label>${largo ? `<textarea id="${id}" rows="${Math.min(8, Math.ceil(v.length / 70) + 1)}"></textarea>` : `<input id="${id}">`}`;
    const el = $('input, textarea', wrap);
    el.value = v;
    el.addEventListener('input', (e) => set(e.target.value));
    if (clave === 'descripcion') {
      const n = document.createElement('small');
      const upd = () => { n.textContent = `${el.value.length} caracteres`; };
      el.addEventListener('input', upd); upd(); wrap.append(n);
    }
  } else if (Array.isArray(v)) {
    wrap.append(lista(obj, clave, ruta));
  } else if (v && typeof v === 'object') {
    const fs = document.createElement('fieldset');
    fs.innerHTML = `<legend>${etiqueta(clave)}</legend>`;
    Object.keys(v).filter((k) => !OCULTOS.has(k)).forEach((k) => fs.append(campo(v, k, [...ruta, k])));
    wrap.append(fs);
  }
  return wrap;
}

function lista(obj, clave, ruta) {
  const arr = obj[clave];
  const box = document.createElement('div');
  box.className = 'adm-lista';
  const render = () => {
    box.innerHTML = `<p class="adm-lista-t">${etiqueta(clave)} <span>(${arr.length})</span></p>`;
    arr.forEach((item, i) => {
      const card = document.createElement('div');
      card.className = 'adm-item';
      const titulo = typeof item === 'object' ? item.nombre || item.titulo || item.q || item.texto?.slice(0, 40) || `Ítem ${i + 1}` : `Ítem ${i + 1}`;
      const bar = document.createElement('div');
      bar.className = 'adm-item-bar';
      bar.innerHTML = `<strong>${i + 1}. ${titulo}</strong><span>
        <button type="button" data-a="up" aria-label="Subir" ${i === 0 ? 'disabled' : ''}>↑</button>
        <button type="button" data-a="down" aria-label="Bajar" ${i === arr.length - 1 ? 'disabled' : ''}>↓</button>
        <button type="button" data-a="del" aria-label="Eliminar">Eliminar</button></span>`;
      bar.addEventListener('click', (e) => {
        const a = e.target.dataset.a; if (!a) return;
        if (a === 'del' && !confirmarBorrado(titulo)) return;
        if (a === 'del') arr.splice(i, 1);
        if (a === 'up') [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
        if (a === 'down') [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
        marcarSucio(); render();
      });
      card.append(bar);
      if (typeof item === 'object') Object.keys(item).forEach((k) => card.append(campo(item, k, [...ruta, i, k])));
      else card.append(campo(arr, i, [...ruta, i]));
      box.append(card);
    });
    const add = document.createElement('button');
    add.type = 'button'; add.className = 'adm-btn'; add.textContent = 'Agregar';
    add.addEventListener('click', () => {
      const molde = arr[0];
      const nuevo = typeof molde === 'object' ? Object.fromEntries(Object.entries(molde).map(([k, val]) => [k, typeof val === 'number' ? 0 : typeof val === 'boolean' ? false : k === 'foto' || k === 'obra' ? FOTOS[0] : ''])) : '';
      if (nuevo && typeof nuevo === 'object' && 'id' in nuevo) nuevo.id = `nuevo-${Date.now()}`;
      arr.push(nuevo); marcarSucio(); render();
    });
    box.append(add);
  };
  render();
  return box;
}
// Evita un diálogo modal del navegador: pide doble click en "Eliminar"
function confirmarBorrado(t) {
  const ahora = Date.now();
  if (confirmarBorrado.ultimo === t && ahora - confirmarBorrado.ts < 2500) return true;
  confirmarBorrado.ultimo = t; confirmarBorrado.ts = ahora;
  toast(`Tocá "Eliminar" otra vez para borrar "${t}".`);
  return false;
}

/* ------------------------------------------------------------ vistas */
function pintarTabs() {
  const nav = $('[data-tabs]');
  const claves = Object.keys(contenido).filter((k) => !OCULTOS.has(k));
  if (conSupabase) claves.push('consultas');
  nav.innerHTML = claves.map((k) => `<button type="button" data-tab="${k}" aria-current="${k === tabActiva}">${k === 'consultas' ? 'Consultas recibidas' : etiqueta(k)}</button>`).join('');
  nav.onclick = (e) => { const k = e.target.dataset.tab; if (k) { tabActiva = k; pintarTabs(); pintarEditor(); } };
}
async function pintarEditor() {
  const ed = $('[data-editor]');
  ed.innerHTML = '';
  if (tabActiva === 'consultas') return pintarConsultas(ed);
  const h = document.createElement('h1');
  h.textContent = etiqueta(tabActiva);
  ed.append(h);
  ed.append(campo(contenido, tabActiva, [tabActiva]));
}
async function pintarConsultas(ed) {
  ed.innerHTML = '<h1>Consultas recibidas</h1><p>Cargando...</p>';
  const r = await fetch(`${SB_URL}/rest/v1/consultas?select=*&order=creado.desc&limit=100`, { headers: headers() });
  const filas = r.ok ? await r.json() : [];
  ed.innerHTML = `<h1>Consultas recibidas</h1>${filas.length ? `<table class="adm-tabla"><thead><tr><th>Fecha</th><th>Nombre</th><th>Contacto</th><th>Interés</th><th>Mensaje</th></tr></thead><tbody>${filas
    .map((f) => `<tr><td>${new Date(f.creado).toLocaleString('es-AR')}</td><td>${esc(f.nombre)}</td><td>${esc(f.contacto)}</td><td>${esc(f.motivo)}</td><td>${esc(f.mensaje)}</td></tr>`).join('')}</tbody></table>` : '<p>Todavía no llegaron consultas.</p>'}`;
}
const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let sucio = false;
function marcarSucio() { sucio = true; $('[data-guardar]').textContent = 'Guardar cambios •'; }
function toast(t) { const el = $('[data-toast]'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 4200); }

/* ------------------------------------------------------------ acciones */
$('[data-guardar]').addEventListener('click', async () => {
  try { await guardar(); sucio = false; $('[data-guardar]').textContent = 'Guardar cambios'; } catch (e) { toast(e.message); }
});
$('[data-exportar]').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(contenido, null, 2)], { type: 'application/json' });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'content.json' });
  a.click(); URL.revokeObjectURL(a.href);
  toast('Descargado. Reemplazá src/data/content.json y volvé a publicar.');
});
$('[data-importar]').addEventListener('change', async (e) => {
  try { contenido = JSON.parse(await e.target.files[0].text()); marcarSucio(); pintarTabs(); pintarEditor(); toast('JSON importado. Revisalo y guardá.'); }
  catch { toast('El archivo no es un JSON válido.'); }
});
$('[data-restaurar]').addEventListener('click', () => {
  if (!confirmarBorrado('todos los cambios')) return;
  localStorage.removeItem(LS); contenido = structuredClone(original); pintarTabs(); pintarEditor(); toast('Se restauró el contenido original.');
});
addEventListener('beforeunload', (e) => { if (sucio) e.preventDefault(); });

/* ------------------------------------------------------------ inicio y login */
async function iniciar() {
  $('[data-modo]').textContent = conSupabase
    ? 'Conectado a Supabase: al guardar se actualiza el sitio publicado.'
    : 'Modo local: los cambios se guardan en este navegador. Usá "Vista previa" para verlos y "Exportar" para publicarlos.';
  if (conSupabase) {
    const hash = new URLSearchParams(location.hash.slice(1));
    token = hash.get('access_token') || sessionStorage.getItem('sb-token');
    if (hash.get('access_token')) { sessionStorage.setItem('sb-token', token); history.replaceState(null, '', location.pathname); }
    if (!token) return mostrarLogin();
  }
  contenido = await cargar();
  $('[data-app]').hidden = false;
  pintarTabs(); pintarEditor();
}
function mostrarLogin() {
  $('[data-login]').hidden = false;
  $('[data-login-form]').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = $('#l-mail').value;
    const r = await fetch(`${SB_URL}/auth/v1/otp?redirect_to=${encodeURIComponent(location.origin + location.pathname)}`, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, create_user: false }) });
    $('[data-login-estado]').textContent = r.ok ? 'Listo, revisá tu mail y abrí el link desde este navegador.' : 'Ese mail no tiene acceso al panel.';
  });
}
iniciar();
