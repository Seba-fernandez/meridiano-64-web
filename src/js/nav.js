// Marca en el menú la sección visible (sin listeners de scroll: IntersectionObserver).
export function initNavActiva() {
  const links = [...document.querySelectorAll('.nav-links a')];
  const mapa = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const a = mapa.get(e.target.id);
      if (!a) continue;
      if (e.isIntersecting) {
        links.forEach((l) => l.removeAttribute('aria-current'));
        a.setAttribute('aria-current', 'true');
      }
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  mapa.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
}
