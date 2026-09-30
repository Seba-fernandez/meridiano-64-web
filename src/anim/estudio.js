// Manifiesto: las líneas del texto aparecen una por una, como renglones de una memoria descriptiva.
import { animate, splitText, stagger } from 'animejs';
import { alEntrar } from './util.js';

export default function estudio(el) {
  const p = el.querySelector('[data-split]');
  const { lines } = splitText(p, { lines: { wrap: 'clip' } });
  animate(lines, { y: '110%', duration: 0 });
  const foto = el.querySelector('.estudio-foto');
  const pic = foto.querySelector('.pic');
  animate(pic, { y: '100%', duration: 0 });
  alEntrar(p, () => {
    animate(lines, { y: ['110%', '0%'], duration: 1100, delay: stagger(80), ease: 'outExpo' });
  }, 0.3);
  alEntrar(foto, () => animate(pic, { y: ['100%', '0%'], duration: 1400, ease: 'inOutQuart' }), 0.05);
}
