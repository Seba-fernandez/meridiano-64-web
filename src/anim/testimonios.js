// Testimonios: las notas caen sobre la mesa y se pueden mover (desktop, puntero fino).
import { animate, createDraggable, stagger } from 'animejs';
import { alEntrar } from './util.js';

export default function testimonios(el) {
  const notas = [...el.querySelectorAll('.nota-cliente')];
  animate(notas, { opacity: 0, y: -60, rotate: 0, duration: 0 });
  alEntrar(el.querySelector('.mesa'), () => {
    animate(notas, {
      opacity: [0, 1], y: [-60, 0],
      rotate: (n) => getComputedStyle(n).getPropertyValue('--rot').trim() || '0deg',
      duration: 900, delay: stagger(140), ease: 'outBack(1.4)',
    });
  }, 0.2);
  if (matchMedia('(pointer: fine) and (min-width: 900px)').matches) {
    notas.forEach((n) => createDraggable(n, { container: el.querySelector('.mesa'), releaseStiffness: 120, releaseDamping: 18 }));
  }
}
