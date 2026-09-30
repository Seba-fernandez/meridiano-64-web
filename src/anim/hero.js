// Hero: la grilla del lienzo se traza y las coordenadas se "calculan".
// El barrido de la lámina y la entrada del rótulo son CSS puro (ver sections.css),
// así el hero se ve completo aun si el JS tarda o no carga.
import { animate, svg, stagger, scrambleText } from 'animejs';

export default function hero(el) {
  const lineas = svg.createDrawable(el.querySelectorAll('.hero-grid .dw'));
  animate(lineas, { draw: ['0 0', '0 1'], duration: 1400, delay: stagger(45, { from: 'center' }), ease: 'outExpo' });
  el.querySelectorAll('[data-scramble]').forEach((s, i) => {
    animate(s, { innerHTML: scrambleText({ chars: '0123456789', duration: 1400, delay: 500 + i * 200 }) });
  });
  // después del barrido la grilla queda tenue para no competir con la foto
  animate(el.querySelector('.hero-grid'), { opacity: [1, 0.3], duration: 1200, delay: 3000, ease: 'outQuad' });
}
