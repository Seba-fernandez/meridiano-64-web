// Proceso: la casa se construye en el orden real de una obra, sincronizada con el scroll.
// Desktop: sección fija (sticky) y la línea de tiempo sigue al scroll.
// Mobile: se construye sola al entrar en pantalla.
import { createTimeline, onScroll, svg, stagger, utils } from 'animejs';
import { alEntrar, esMobile } from './util.js';

export default function proceso(el) {
  const $ = (s) => el.querySelectorAll(s);
  const pasos = [...$('.paso')];
  const grupo = (id) => svg.createDrawable($(`#${id} .dw`));
  const hiladas = $('#g-muros .hilada');

  const marcar = (i) => pasos.forEach((p, j) => { p.classList.toggle('is-on', j === i); p.classList.toggle('is-done', j < i); });
  const mobile = esMobile();

  // estados iniciales explícitos (la línea de tiempo sincronizada con el scroll arranca en 0)
  utils.set($('#g-cotas text'), { opacity: 0 });
  utils.set($('.excav'), { opacity: 0 });

  const tl = createTimeline({
    defaults: { ease: 'inOutSine' },
    autoplay: mobile ? false : onScroll({ target: el, enter: 'top top', leave: 'bottom bottom', sync: 0.35 }),
    onUpdate: (t) => marcar(Math.min(3, Math.floor(t.progress * 4.2))),
  });

  tl.label('cimientos')
    .add($('.excav'), { opacity: [0, 1], duration: 400 })
    .add(svg.createDrawable($('#g-cimientos .dw:not(.excav)')), { draw: ['0 0', '0 1'], duration: 1000, delay: stagger(40) })
    .label('muros')
    .add(svg.createDrawable($('#g-muros > .dw:not(.hilada)')), { draw: ['0 0', '0 1'], duration: 600 })
    .add(svg.createDrawable(hiladas), { draw: ['0 0', '0 1'], duration: 500, delay: stagger(60, { reversed: true }) }, '<<')
    .label('techo')
    .add(grupo('g-techo'), { draw: ['0 0', '0 1'], duration: 900, delay: stagger(80) })
    .label('aberturas')
    .add(grupo('g-aberturas'), { draw: ['0 0', '0 1'], duration: 1000, delay: stagger(60) })
    .add(grupo('g-cotas'), { draw: ['0 0', '0 1'], duration: 600 })
    .add($('#g-cotas text'), { opacity: [0, 1], duration: 400 }, '<');

  if (mobile) {
    tl.seek(0);
    alEntrar(el.querySelector('.casa'), () => {
      tl.play();
    }, 0.4);
  }
}
