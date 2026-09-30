// Dispara fn una sola vez cuando el elemento entra en pantalla.
export function alEntrar(el, fn, umbral = 0.25) {
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    fn();
  }, { threshold: umbral });
  io.observe(el);
}
export const esMobile = () => matchMedia('(max-width: 899px)').matches;
