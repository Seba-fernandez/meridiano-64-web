// Manzana: calles y lotes se trazan al entrar, como un plano de mensura.
import { animate, createTimeline, svg, stagger } from 'animejs';
import { alEntrar } from './util.js';

export default function obras(el) {
  const plano = el.querySelector('.manzana');
  const calles = svg.createDrawable(plano.querySelectorAll('.calles .dw:not(.dash), .norte .dw'));
  const punteadas = plano.querySelectorAll('.dash');
  const lotes = [...plano.querySelectorAll('.lote')];
  const bordes = svg.createDrawable(lotes.map((l) => l.querySelector('.lote-borde')));
  const interiores = svg.createDrawable(plano.querySelectorAll('.lote .dw:not(.lote-borde):not(.dash)'));
  const textos = plano.querySelectorAll('text');
  animate([calles, bordes, interiores].flat(), { draw: '0 0', duration: 0 });
  animate([...textos, ...punteadas], { opacity: 0, duration: 0 });

  alEntrar(plano, () => {
    createTimeline({ defaults: { ease: 'inOutQuad' } })
      .add(calles, { draw: ['0 0', '0 1'], duration: 900, delay: stagger(60) })
      .add(bordes, { draw: ['0 0', '0 1'], duration: 700, delay: stagger(110) }, '-=400')
      .add(interiores, { draw: ['0 0', '0 1'], duration: 600, delay: stagger(12) }, '-=500')
      .add([...punteadas, ...textos], { opacity: [0, 1], duration: 500, delay: stagger(20) }, '-=300');
  }, 0.3);
}
