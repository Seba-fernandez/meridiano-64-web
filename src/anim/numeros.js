// Números: la cifra sube y la cota la mide.
import { animate, svg, stagger, utils } from 'animejs';
import { alEntrar } from './util.js';

export default function numeros(el) {
  const cotas = svg.createDrawable(el.querySelectorAll('.numero-cota .dw'));
  animate(cotas, { draw: '0 0', duration: 0 });
  alEntrar(el, () => {
    animate(cotas, { draw: ['0 0', '0 1'], duration: 1200, delay: stagger(150), ease: 'inOutQuart' });
    el.querySelectorAll('[data-count]').forEach((n, i) => {
      const fin = +n.dataset.count;
      const desde = n.dataset.anio ? fin - 12 : 0;
      const v = { x: desde };
      animate(v, { x: fin, duration: 1600, delay: i * 150, ease: 'outExpo', modifier: utils.round(0), onUpdate: () => { n.textContent = v.x; } });
    });
  }, 0.4);
}
