// Menú lateral con <dialog>: foco atrapado, Escape y capa superior nativos.
export function initMenu() {
  const dlg = document.getElementById('menu');
  const abrir = document.querySelector('[data-menu-open]');
  if (!dlg || !abrir) return;

  const cerrar = (despues) => {
    if (!dlg.open) return;
    dlg.classList.add('is-closing');
    const fin = () => {
      dlg.classList.remove('is-closing');
      dlg.close();
      abrir.setAttribute('aria-expanded', 'false');
      despues?.();
    };
    matchMedia('(prefers-reduced-motion: reduce)').matches ? fin() : setTimeout(fin, 280);
  };

  abrir.addEventListener('click', () => {
    dlg.showModal();
    abrir.setAttribute('aria-expanded', 'true');
  });
  dlg.querySelector('[data-menu-close]')?.addEventListener('click', () => cerrar());
  // click en la franja visible del hero (fuera del panel) cierra
  dlg.addEventListener('click', (e) => { if (e.target === dlg) cerrar(); });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); cerrar(); });
  dlg.querySelectorAll('[data-menu-link]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const destino = document.querySelector(a.getAttribute('href'));
      cerrar(() => {
        destino?.scrollIntoView({ behavior: 'smooth' });
        destino?.setAttribute('tabindex', '-1');
        destino?.focus({ preventScroll: true });
      });
    })
  );
  // si se agranda la pantalla con el menú abierto, se cierra
  matchMedia('(min-width: 900px)').addEventListener('change', (m) => m.matches && cerrar());
}
