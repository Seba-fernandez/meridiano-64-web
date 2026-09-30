// Plano de manzana: elegir un lote muestra la obra; la ficha compara lámina y foto.
export function initObras() {
  const sec = document.getElementById('obras');
  const data = JSON.parse(document.getElementById('data-obras')?.textContent || '[]');
  if (!sec || !data.length) return;

  const lotes = [...sec.querySelectorAll('.lote')];
  const fotos = [...sec.querySelectorAll('.obra-foto')];
  const campos = sec.querySelectorAll('[data-o]');
  let actual = 0;

  const seleccionar = (i) => {
    actual = (i + data.length) % data.length;
    const o = data[actual];
    lotes.forEach((l, j) => { l.classList.toggle('is-on', j === actual); l.setAttribute('aria-pressed', j === actual); });
    fotos.forEach((f, j) => f.classList.toggle('is-on', j === actual));
    campos.forEach((el) => { el.textContent = o[el.dataset.o]; });
  };

  lotes.forEach((l, i) => {
    l.addEventListener('click', () => seleccionar(i));
    l.addEventListener('mouseenter', () => matchMedia('(hover: hover)').matches && seleccionar(i));
    l.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); seleccionar(i); abrirFicha(); }
    });
  });
  sec.querySelector('[data-prev]')?.addEventListener('click', () => seleccionar(actual - 1));
  sec.querySelector('[data-next]')?.addEventListener('click', () => seleccionar(actual + 1));

  // ----- ficha
  const dlg = document.getElementById('ficha');
  const cmp = dlg.querySelector('[data-comparador]');
  const rango = dlg.querySelector('.cmp-range');
  const set = (n, dir, ext, ws) => ws.map((w) => `/img/${dir}${n}-${w}.${ext} ${w}w`).join(', ');

  function abrirFicha() {
    const o = data[actual];
    dlg.querySelectorAll('[data-f]').forEach((el) => {
      if (el.dataset.f === 'nota') { el.hidden = !o.ejemplo; return; }
      el.textContent = o[el.dataset.f] ?? '';
    });
    const f = cmp.querySelector('.cmp-foto'), l = cmp.querySelector('.cmp-lamina');
    f.querySelector('source').srcset = set(o.foto, '', 'avif', [800, 1200, 1600]);
    f.querySelector('img').src = `/img/${o.foto}-800.jpg`;
    f.querySelector('img').alt = `${o.nombre} terminada`;
    l.querySelector('source').srcset = set(o.foto, 'laminas/', 'avif', [800, 1200]);
    l.querySelector('img').src = `/img/laminas/${o.foto}-1200.webp`;
    l.querySelector('img').alt = `Lámina de línea de ${o.nombre}`;
    [f, l].forEach((p) => p.querySelector('source').sizes = '(min-width: 900px) 64vw, 100vw');
    rango.value = 50; cmp.style.setProperty('--pos', '50%');
    dlg.showModal();
    // pequeña demostración del comparador al abrir
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      import('animejs').then(({ animate }) => {
        const v = { p: 88 };
        animate(v, { p: [88, 50], duration: 1100, ease: 'outExpo', delay: 250, onUpdate: () => { cmp.style.setProperty('--pos', `${v.p}%`); rango.value = v.p; } });
      });
    }
  }
  sec.querySelector('[data-ficha]')?.addEventListener('click', abrirFicha);
  rango.addEventListener('input', () => cmp.style.setProperty('--pos', `${rango.value}%`));
  dlg.querySelector('[data-ficha-close]').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

  seleccionar(0);
}
