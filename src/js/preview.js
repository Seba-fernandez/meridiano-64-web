// Vista previa del panel: si el admin guardó cambios en este navegador,
// re-renderiza las secciones con ese contenido (el sitio publicado no cambia).
import * as s from '../render/sections.js';
import lqip from '../data/lqip.json';

export function aplicarPreview() {
  let c;
  try { c = JSON.parse(localStorage.getItem('meridiano:contenido') || 'null'); } catch { c = null; }
  if (!c) return false;
  document.querySelector('main').innerHTML = s.main(c, lqip);
  document.querySelector('.footer').outerHTML = s.footer(c);
  document.title = `Vista previa · ${c.seo.titulo}`;
  const aviso = document.createElement('p');
  aviso.className = 'aviso-preview';
  aviso.innerHTML = 'Vista previa con cambios sin publicar. <a href="/admin/">Volver al panel</a>';
  document.body.prepend(aviso);
  return true;
}
