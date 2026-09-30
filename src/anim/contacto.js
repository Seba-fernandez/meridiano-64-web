// Contacto: el muro se levanta hilada por hilada, de abajo hacia arriba,
// y el último ladrillo en asentarse es el botón de WhatsApp.
import { animate, createTimeline, stagger } from 'animejs';
import { alEntrar } from './util.js';

export default function contacto(el) {
  const muro = el.querySelector('.muro');
  const lads = [...muro.querySelectorAll('.lad')];
  const ultimo = el.querySelector('.ladrillo.ultimo');
  animate(lads, { opacity: 0, y: -24, duration: 0 });
  animate(ultimo, { opacity: 0, y: -80, duration: 0 });
  alEntrar(muro, () => {
    createTimeline()
      .add(lads, {
        opacity: [0, 1], y: [-24, 0], duration: 420, ease: 'outBounce',
        delay: (l) => (+getComputedStyle(l).getPropertyValue('--f')) * 180 + Math.random() * 90,
      })
      .add(ultimo, { opacity: [0, 1], y: [-80, 0], duration: 700, ease: 'outBounce' }, '-=150');
  }, 0.35);
}
