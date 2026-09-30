// Punto de entrada. Carga solo lo esencial; cada animación se importa
// cuando su sección está a una pantalla de distancia.
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';
import { initMenu } from './js/menu.js';
import { initNavActiva } from './js/nav.js';
import { initForm } from './js/form.js';

const root = document.documentElement;
root.classList.add('anim-ready');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Vista previa del panel: re-renderiza con el contenido guardado en este navegador (antes de iniciar el resto)
if (new URLSearchParams(location.search).has('preview')) {
  const { aplicarPreview } = await import('./js/preview.js');
  aplicarPreview();
}

initMenu();
initNavActiva();
initForm();

// Interacciones de Obras (no son animación: siempre se cargan, cuando hace falta)
cuandoCerca('#obras', () => import('./js/obras.js').then((m) => m.initObras()));

if (!reduce) {
  const modulos = {
    '.hero': () => import('./anim/hero.js'),
    '.estudio': () => import('./anim/estudio.js'),
    '.proceso': () => import('./anim/proceso.js'),
    '.obras': () => import('./anim/obras.js'),
    '.numeros': () => import('./anim/numeros.js'),
    '.testimonios': () => import('./anim/testimonios.js'),
    '.contacto': () => import('./anim/contacto.js'),
  };
  for (const [sel, cargar] of Object.entries(modulos)) {
    cuandoCerca(sel, (el) => cargar().then((m) => m.default(el)));
  }
  cuandoCerca('.cota', (el) => import('./anim/cotas.js').then((m) => m.default(el)), true);
}

/** Ejecuta fn cuando el elemento está a ~1 pantalla de entrar al viewport. */
function cuandoCerca(sel, fn, todos = false) {
  const els = todos ? document.querySelectorAll(sel) : [document.querySelector(sel)].filter(Boolean);
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      fn(e.target);
    }
  }, { rootMargin: '100% 0px 100% 0px' });
  els.forEach((el) => io.observe(el));
}
