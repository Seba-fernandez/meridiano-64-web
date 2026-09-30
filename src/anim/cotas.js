// Divisores de sección: la línea de cota se dibuja de izquierda a derecha al entrar.
import { animate, svg } from 'animejs';
import { alEntrar } from './util.js';

export default function cota(el) {
  const trazo = svg.createDrawable(el.querySelector('.dw'));
  const textos = el.querySelectorAll('span');
  animate(trazo, { draw: '0 0', duration: 0 });
  if (textos.length) animate(textos, { opacity: 0, duration: 0 });
  alEntrar(el, () => {
    animate(trazo, { draw: ['0 0', '0 1'], duration: 1200, ease: 'inOutQuart' });
    if (textos.length) animate(textos, { opacity: [0, 1], x: [-8, 0], duration: 700, delay: 500, ease: 'outQuad' });
  }, 0.9);
}
