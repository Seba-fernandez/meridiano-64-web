// Plantillas de cada sección. Funciones puras: reciben el contenido y devuelven HTML.
// Se ejecutan en el build (HTML estático, bueno para SEO) y en el navegador en modo vista previa del admin.
import { icons } from './icons.js';
import { casaSVG, manzanaSVG, logoSVG } from './svg.js';

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// anchos generados por tools/imagenes.mjs
const ANCHOS = {
  hero: [640, 1024, 1600, 2400],
  obra: [480, 800, 1200, 1600],
  base: [480, 800, 1200],
};
const anchosDe = (name) => (name === 'hero' ? ANCHOS.hero : name.startsWith('obra-') ? ANCHOS.obra : ANCHOS.base);

export function picture(name, lqip, { alt = '', sizes = '100vw', eager = false, cls = '', dir = '' } = {}) {
  const ws = anchosDe(name);
  const set = (ext) => ws.map((w) => `/img/${dir}${name}-${w}.${ext} ${w}w`).join(', ');
  const lq = lqip[name] || { ratio: 1.5, src: '' };
  const fw = ws[Math.min(1, ws.length - 1)];
  const h = Math.round(fw / lq.ratio);
  return `<picture class="pic ${cls}" style="--lq:url(${lq.src})">
  <source type="image/avif" srcset="${set('avif')}" sizes="${sizes}">
  <source type="image/webp" srcset="${set('webp')}" sizes="${sizes}">
  <img src="/img/${name}-${fw}.jpg" alt="${esc(alt)}" width="${fw}" height="${h}" ${eager ? 'fetchpriority="high" loading="eager"' : 'loading="lazy"'} decoding="async">
</picture>`;
}

const laminaSet = (name, ext) => [800, 1200].map((w) => `/img/laminas/${name}-${w}.${ext} ${w}w`).join(', ');
const waLink = (c, texto = 'Hola Meridiano 64, quiero hacer una consulta.') => `https://wa.me/${c.estudio.whatsapp}?text=${encodeURIComponent(texto)}`;

// Divisor de sección: línea fina que se dibuja, con rótulo opcional
const cota = (label = '', coord = '') => `<div class="cota" aria-hidden="true">
  <svg class="cota-svg" viewBox="0 0 1000 12" preserveAspectRatio="none"><path class="dw" d="M0 6H1000M0 0V12M1000 0V12"/></svg>
  ${label ? `<span class="cota-l">${esc(label)}</span>` : ''}${coord ? `<span class="cota-r">${esc(coord)}</span>` : ''}
</div>`;

/* ---------------------------------------------------------------- HEADER */
export function header(c) {
  const links = [['#obras', 'Obras'], ['#proceso', 'Proceso'], ['#en-obra', 'En obra'], ['#contacto', 'Contacto']];
  return `<a class="skip" href="#contenido">Saltar al contenido</a>
<header class="nav" data-nav>
  <a class="brand" href="#top" aria-label="${esc(c.estudio.nombre)}, volver al inicio">${logoSVG()}<span>${esc(c.estudio.nombre)}</span></a>
  <nav class="nav-links" aria-label="Principal">${links.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>
  <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="menu" data-menu-open>
    <span class="cruz" aria-hidden="true"><i></i><i></i><i></i></span><span class="sr">Abrir menú</span>
  </button>
</header>
<dialog class="menu" id="menu" aria-label="Menú principal">
  <div class="menu-panel">
    <button class="menu-close" type="button" data-menu-close>${icons.x}<span class="sr">Cerrar menú</span></button>
    <nav aria-label="Menú móvil"><ol class="menu-list">
      ${links.map(([h, t], i) => `<li style="--i:${i}"><a href="${h}" data-menu-link><span class="menu-n">${String(i + 1).padStart(2, '0')}</span>${t}</a></li>`).join('')}
    </ol></nav>
    <div class="menu-foot">
      <a href="${waLink(c)}" target="_blank" rel="noopener">${icons['whatsapp-logo']}WhatsApp</a>
      <a href="${esc(c.estudio.instagram)}" target="_blank" rel="noopener">${icons['instagram-logo']}Instagram</a>
      <p class="mono">${esc(c.estudio.coordenadas)}</p>
    </div>
  </div>
</dialog>`;
}

/* ---------------------------------------------------------------- HERO */
export function hero(c, lqip) {
  const [lat, lon] = c.estudio.coordenadas.split(' ');
  const cols = Array.from({ length: 11 }, (_, i) => `<path class="dw" d="M${(i + 1) * 100} 0V1000"/>`).join('');
  return `<section class="hero" id="top" aria-labelledby="hero-t">
  <div class="hero-media">
    ${picture('hero', lqip, { alt: 'Dúplex blancos con portones negros, fachada terminada a pleno sol', eager: true, cls: 'hero-foto' })}
    <div class="hero-lamina" aria-hidden="true">
      <picture>
        <source type="image/avif" srcset="${[1024, 1600, 2400].map((w) => `/img/laminas/hero-${w}.avif ${w}w`).join(', ')}" sizes="100vw">
        <img src="/img/laminas/hero-1600.webp" alt="" width="1600" height="1067" fetchpriority="high" decoding="async">
      </picture>
    </div>
    <span class="hero-barrido" aria-hidden="true"></span>
  </div>
  <svg class="hero-grid" viewBox="0 0 1200 1000" preserveAspectRatio="none" aria-hidden="true">${cols}</svg>
  <p class="hero-coord mono"><span class="sr">Coordenadas: </span><span data-scramble>${esc(lat)}</span><br><span data-scramble>${esc(lon)}</span></p>
  <div class="hero-rotulo">
    <h1 id="hero-t" class="hero-t">${esc(c.hero.titulo).replace(' con ', '<br>con ')}</h1>
    <p class="hero-bajada">${esc(c.hero.bajada)}</p>
    <div class="hero-ctas">
      <a class="ladrillo" href="#contacto"><span>${esc(c.hero.cta)}</span></a>
      <a class="link-cota" href="#obras">${esc(c.hero.cta_secundario)}${icons['arrow-right']}</a>
    </div>
  </div>
</section>`;
}

/* ---------------------------------------------------------------- ESTUDIO */
export function estudio(c, lqip) {
  return `<section class="estudio" id="estudio" aria-label="Quiénes somos">
  ${cota()}
  <div class="estudio-grid">
    <p class="manifiesto" data-split>${esc(c.manifiesto)}</p>
    <figure class="estudio-foto">${picture('estudio-maqueta', lqip, { alt: 'Maqueta blanca de estudio con fachada de aberturas repetidas', sizes: '(min-width: 900px) 34vw, 90vw' })}</figure>
    <dl class="estudio-datos">
      <div><dt>Hacemos</dt><dd>Dúplex y casas</dd></div>
      <div><dt>Dónde</dt><dd>${esc(c.estudio.zona)}</dd></div>
      <div><dt>Primera obra</dt><dd>2022</dd></div>
    </dl>
  </div>
</section>`;
}

/* ---------------------------------------------------------------- PROCESO */
export function proceso(c) {
  return `<section class="proceso" id="proceso" aria-labelledby="proceso-t">
  <div class="proceso-sticky">
    <div class="proceso-texto">
      <h2 id="proceso-t" class="h2">Así se levanta una casa Meridiano.</h2>
      <ol class="pasos">
        ${c.proceso.map((p, i) => `<li class="paso" data-paso="${i}"><h3>${esc(p.titulo)}</h3><p>${esc(p.texto)}</p></li>`).join('')}
      </ol>
    </div>
    <div class="proceso-lamina">
      <span class="lamina-coord mono" aria-hidden="true">${esc(c.estudio.coordenadas)}</span>
      ${casaSVG()}
    </div>
  </div>
</section>`;
}

/* ---------------------------------------------------------------- OBRAS */
export function obras(c, lqip) {
  const primera = c.obras[0];
  return `<section class="obras" id="obras" aria-labelledby="obras-t">
  ${cota('Obras', `${c.obras.length} desarrollos entregados`)}
  <div class="obras-head">
    <h2 id="obras-t" class="h2">Obras que ya están habitadas.</h2>
    <p class="lead">Cada lote es una casa real en Manantiales o La Calera. Tocá uno para ver del trazo a la obra terminada.</p>
  </div>
  <div class="obras-grid">
    <div class="manzana-wrap">${manzanaSVG(c.obras)}</div>
    <div class="obra-preview" aria-live="polite">
      <div class="obra-fotos">
        ${c.obras.map((o, i) => `<div class="obra-foto${i === 0 ? ' is-on' : ''}" data-foto="${o.id}">${picture(o.foto, lqip, { alt: `${o.nombre}, ${o.tipologia} en ${o.zona}`, sizes: '(min-width: 900px) 44vw, 92vw' })}</div>`).join('')}
        <div class="rotulo">
          <span class="rotulo-anio" data-o="anio">${primera.anio}</span>
          <span class="rotulo-nombre"><span data-o="nombre">${esc(primera.nombre)}</span>.<br><span data-o="zona">${esc(primera.zona)}</span>.</span>
        </div>
      </div>
      <div class="obra-info">
        <p class="mono" data-o="coord">${esc(primera.coord)}</p>
        <p data-o="resumen">${esc(primera.resumen)}</p>
        <div class="obra-acciones">
          <button class="btn-linea" type="button" data-ficha>Ver ficha de la obra${icons['arrow-up-right']}</button>
          <div class="obra-nav">
            <button type="button" data-prev aria-label="Obra anterior">${icons['arrow-right']}</button>
            <button type="button" data-next aria-label="Obra siguiente">${icons['arrow-right']}</button>
          </div>
        </div>
      </div>
    </div>
  </div>
  <dialog class="ficha" id="ficha" aria-labelledby="ficha-t">
    <div class="ficha-inner">
      <button class="ficha-close" type="button" data-ficha-close>${icons.x}<span class="sr">Cerrar ficha</span></button>
      <div class="comparador" data-comparador style="--pos:50%">
        <picture class="cmp-foto"><source type="image/avif" data-srcset-avif><img alt="" data-src-foto width="1200" height="800"></picture>
        <picture class="cmp-lamina"><source type="image/avif" data-srcset-lamina-avif><img alt="" data-src-lamina width="1200" height="800"></picture>
        <span class="cmp-linea" aria-hidden="true">${icons['arrows-left-right']}</span>
        <label class="sr" for="cmp-range">Comparar lámina y obra terminada</label>
        <input id="cmp-range" class="cmp-range" type="range" min="0" max="100" value="50">
      </div>
      <div class="ficha-datos">
        <p class="mono" data-f="coord"></p>
        <h3 id="ficha-t" class="h3" data-f="nombre"></h3>
        <p data-f="resumen"></p>
        <dl>
          <div><dt>Año</dt><dd data-f="anio"></dd></div>
          <div><dt>Zona</dt><dd data-f="zona"></dd></div>
          <div><dt>Tipología</dt><dd data-f="tipologia"></dd></div>
          <div><dt>Superficie</dt><dd><span data-f="m2"></span> m²</dd></div>
          <div><dt>Unidades</dt><dd data-f="unidades"></dd></div>
          <div><dt>Estado</dt><dd data-f="estado"></dd></div>
        </dl>
        <p class="nota" data-f="nota">Superficie, unidades y tipología son datos de ejemplo hasta que Meridiano los confirme.</p>
      </div>
    </div>
  </dialog>
  <script type="application/json" id="data-obras">${JSON.stringify(c.obras).replace(/</g, '\\u003c')}</script>
</section>`;
}

/* ---------------------------------------------------------------- EN OBRA */
export function enObra(c, lqip) {
  const e = c.en_obra;
  return `<section class="en-obra" id="en-obra" aria-labelledby="enobra-t">
  ${cota('En obra', 'Rincones de Manantiales')}
  <div class="enobra-grid">
    <figure class="enobra-foto">${picture('en-obra', lqip, { alt: 'Muros de ladrillo y hormigón en construcción', sizes: '(min-width: 900px) 55vw, 100vw' })}</figure>
    <div class="enobra-texto">
      <h2 id="enobra-t" class="h2">${esc(e.nombre)}.</h2>
      <p class="lead">${esc(e.texto)}</p>
      <ol class="etapas" style="--actual:${e.etapa_actual}">
        ${e.etapas.map((t, i) => `<li class="${i < e.etapa_actual ? 'hecha' : i === e.etapa_actual ? 'actual' : ''}"><span>${esc(t)}</span>${i === e.etapa_actual ? '<em>Ahora</em>' : ''}</li>`).join('')}
      </ol>
      <dl class="enobra-datos">
        <div><dt>Entrega estimada</dt><dd>${esc(e.entrega)}</dd></div>
        <div><dt>Unidades disponibles</dt><dd>${esc(e.unidades_disponibles)}</dd></div>
      </dl>
      <a class="link-cota" href="#contacto" data-motivo="comprar">Pedir disponibilidad${icons['arrow-right']}</a>
    </div>
  </div>
</section>`;
}

/* ---------------------------------------------------------------- SERVICIOS */
export function servicios(c) {
  return `<section class="servicios" id="servicios" aria-labelledby="serv-t">
  ${cota()}
  <div class="serv-grid">
    <div>
      <h2 id="serv-t" class="h2">Qué hacemos.</h2>
      <div class="aparejo">
        ${c.servicios.map((s, i) => `<article class="pieza pieza-${i}"><h3>${esc(s.titulo)}</h3><p>${esc(s.texto)}</p></article>`).join('')}
      </div>
    </div>
    <div class="faq">
      <h3 class="h3">Preguntas frecuentes</h3>
      ${c.preguntas.map((p) => `<details><summary>${esc(p.q)}${icons.plus}</summary><p>${esc(p.a)}</p></details>`).join('')}
    </div>
  </div>
</section>`;
}

/* ---------------------------------------------------------------- NÚMEROS */
export function numeros(c) {
  return `<section class="numeros" aria-label="Meridiano 64 en números">
  ${c.numeros.map((n) => `<div class="numero">
    <p class="numero-v" data-count="${n.valor}" data-anio="${n.anio ? 1 : ''}" aria-label="${n.valor}">${n.valor}${esc(n.sufijo)}</p>
    <svg class="numero-cota" viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden="true"><path class="dw" d="M0 6H300M0 0V12M300 0V12"/></svg>
    <p class="numero-t">${esc(n.texto)}</p>
  </div>`).join('')}
</section>`;
}

/* ---------------------------------------------------------------- TESTIMONIOS */
export function testimonios(c, lqip) {
  const iniciales = (n) => n.split(/\s+y\s+|\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('');
  const hayEjemplo = c.testimonios.some((t) => t.ejemplo);
  return `<section class="testimonios" id="testimonios" aria-labelledby="test-t">
  <div class="test-head">
    <h2 id="test-t" class="h2">Lo cuentan quienes ya viven ahí.</h2>
    ${hayEjemplo ? '<p class="badge-ejemplo">Testimonios de ejemplo: se reemplazan por reseñas reales desde el panel.</p>' : ''}
  </div>
  <div class="mesa">
    ${c.testimonios.map((t, i) => `<figure class="nota-cliente nota-${i}">
      <span class="cinta" aria-hidden="true"></span>
      <div class="nota-foto">${picture(t.obra, lqip, { alt: '', sizes: '(min-width: 900px) 22vw, 70vw' })}</div>
      <blockquote><p>“${esc(t.texto)}”</p></blockquote>
      <figcaption><span class="inic" aria-hidden="true">${esc(iniciales(t.nombre))}</span><span><strong>${esc(t.nombre)}</strong><br>${esc(t.rol)}</span></figcaption>
    </figure>`).join('')}
  </div>
</section>`;
}

/* ---------------------------------------------------------------- CONTACTO */
export function contacto(c) {
  const filas = 8, porFila = 5;
  let ladrillos = '';
  for (let f = 0; f < filas; f++) {
    const n = f % 2 ? porFila + 1 : porFila;
    for (let i = 0; i < n; i++) {
      const medio = f % 2 && (i === 0 || i === n - 1);
      ladrillos += `<span class="lad${medio ? ' medio' : ''}" style="--f:${filas - 1 - f};--bx:${(i * 37 + f * 91) % 100}%;--by:${(i * 53 + f * 29) % 100}%"></span>`;
    }
  }
  return `<section class="contacto" id="contacto" aria-labelledby="cont-t">
  ${cota('Contacto', c.estudio.coordenadas)}
  <div class="cont-grid">
    <div class="cont-form-wrap">
      <h2 id="cont-t" class="h2">Contanos qué querés construir.</h2>
      <p class="lead">Una primera charla sin compromiso para ver si tu idea entra en el terreno y en el presupuesto.</p>
      <form class="form" data-form novalidate>
        <div class="campo"><label for="f-nombre">Nombre</label><input id="f-nombre" name="nombre" autocomplete="name" required aria-describedby="e-nombre"><p class="error" id="e-nombre" aria-live="polite"></p></div>
        <div class="campo"><label for="f-contacto">WhatsApp o mail</label><input id="f-contacto" name="contacto" autocomplete="email" required aria-describedby="e-contacto"><p class="error" id="e-contacto" aria-live="polite"></p></div>
        <div class="campo"><label for="f-motivo">Me interesa</label>
          <select id="f-motivo" name="motivo"><option value="comprar">Comprar una unidad</option><option value="construir">Construir en mi terreno</option><option value="otra">Otra consulta</option></select></div>
        <div class="campo campo-full"><label for="f-mensaje">¿Qué tenés en mente?</label><textarea id="f-mensaje" name="mensaje" rows="4"></textarea></div>
        <button class="ladrillo" type="submit"><span>Enviar consulta</span></button>
        <p class="form-estado" role="status" aria-live="polite"></p>
      </form>
    </div>
    <div class="muro-wrap">
      <div class="muro" aria-hidden="true">${ladrillos}</div>
      <a class="ladrillo ultimo" href="${waLink(c)}" target="_blank" rel="noopener">${icons['whatsapp-logo']}<span>Escribinos por WhatsApp</span></a>
      <dl class="cont-datos">
        <div><dt>Mail</dt><dd><a href="mailto:${esc(c.estudio.email)}">${esc(c.estudio.email)}</a></dd></div>
        <div><dt>Teléfono</dt><dd>${esc(c.estudio.telefono)}</dd></div>
        <div><dt>Horario</dt><dd>${esc(c.estudio.horario)}</dd></div>
      </dl>
    </div>
  </div>
</section>`;
}

/* ---------------------------------------------------------------- FOOTER */
export function footer(c) {
  return `<footer class="footer">
  <div class="meridiano" aria-hidden="true"><span class="meridiano-l"></span><span class="mono">64°</span></div>
  <div class="caratula">
    <div class="car-marca">${logoSVG()}<p>${esc(c.estudio.nombre)}<br><span>${esc(c.estudio.firma)}</span></p></div>
    <div><p class="car-k">Estudio</p><p>${esc(c.estudio.direccion)}</p></div>
    <div><p class="car-k">Contacto</p><p><a href="mailto:${esc(c.estudio.email)}">${esc(c.estudio.email)}</a><br><a href="${waLink(c)}" target="_blank" rel="noopener">WhatsApp</a></p></div>
    <div><p class="car-k">Redes</p><p><a href="${esc(c.estudio.instagram)}" target="_blank" rel="noopener">Instagram</a></p></div>
    <div class="car-legal"><p>© ${new Date().getFullYear()} Meridiano. Todos los derechos reservados.</p><a href="/admin/" class="car-admin">Administrar</a></div>
  </div>
</footer>`;
}

/* ---------------------------------------------------------------- HEAD / SEO */
export function head(c) {
  const s = c.seo;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['HomeAndConstructionBusiness', 'LocalBusiness'],
        '@id': `${s.url}/#estudio`,
        name: c.estudio.nombre,
        slogan: c.estudio.firma,
        url: s.url,
        image: `${s.url}/og.jpg`,
        telephone: c.estudio.telefono,
        email: c.estudio.email,
        areaServed: ['Manantiales, Córdoba', 'La Calera, Córdoba', 'Córdoba, Argentina'],
        address: { '@type': 'PostalAddress', addressLocality: 'Córdoba', addressRegion: 'Córdoba', addressCountry: 'AR' },
        geo: { '@type': 'GeoCoordinates', latitude: -31.47297, longitude: -64.26719 },
        sameAs: [c.estudio.instagram],
      },
      {
        '@type': 'FAQPage',
        mainEntity: c.preguntas.map((p) => ({ '@type': 'Question', name: p.q, acceptedAnswer: { '@type': 'Answer', text: p.a } })),
      },
    ],
  };
  return `<title>${esc(s.titulo)}</title>
<meta name="description" content="${esc(s.descripcion)}">
<link rel="canonical" href="${esc(s.url)}/">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_AR">
<meta property="og:site_name" content="${esc(c.estudio.nombre)}">
<meta property="og:title" content="${esc(s.titulo)}">
<meta property="og:description" content="${esc(s.descripcion)}">
<meta property="og:url" content="${esc(s.url)}/">
<meta property="og:image" content="${esc(s.url)}/og.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(s.titulo)}">
<meta name="twitter:description" content="${esc(s.descripcion)}">
<meta name="twitter:image" content="${esc(s.url)}/og.jpg">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
}

export function main(c, lqip) {
  return [hero(c, lqip), estudio(c, lqip), proceso(c), obras(c, lqip), enObra(c, lqip), servicios(c), numeros(c), testimonios(c, lqip), contacto(c)].join('\n');
}
