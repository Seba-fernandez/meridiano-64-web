// Láminas vectoriales dibujadas por código.
// Todo es trazo (stroke) para que anime.js pueda "dibujarlo" con svg.createDrawable().
// Cada grupo (id) corresponde a una etapa de obra y se anima por separado.

const r = (n) => Math.round(n * 10) / 10;

/* ------------------------------------------------------------------ */
/* Casa del proceso: fachada de un dúplex que se arma por etapas       */
/* ------------------------------------------------------------------ */
export function casaSVG() {
  const G = 400; // nivel de terreno
  const L = 60, R = 580; // límites de muros
  const parts = [];

  // 1. CIMIENTOS: excavación, viga de fundación y zapatas
  const zapatas = [70, 180, 305, 430, 555]
    .map((x) => `<path class="dw" d="M${x - 18} ${G + 6}h36v26h-36z"/><path class="dw" d="M${x} ${G + 6}v26"/>`)
    .join('');
  parts.push(`<g id="g-cimientos">
    <path class="dw excav" d="M36 ${G}v46h568v-46"/>
    <path class="dw" d="M${L - 6} ${G}h${R - L + 12}v6h-${R - L + 12}z"/>
    ${zapatas}
    <path class="dw terreno" d="M16 ${G}H624"/>
  </g>`);

  // 2. MUROS: hiladas de ladrillo en planta baja + volumen de planta alta
  const hiladas = [];
  const alto = 13, largo = 40;
  for (let i = 0, y = G - alto; y >= 262; i++, y -= alto) {
    const off = i % 2 ? largo / 2 : 0;
    let d = `M${L} ${r(y)}h${R - L}`; // junta horizontal
    for (let x = L + off; x < R; x += largo) d += `M${r(x)} ${r(y)}v${alto}`;
    hiladas.push(`<path class="dw hilada" d="${d}"/>`);
  }
  // huecos de portones y puertas: las hiladas no pasan por encima
  const huecos = [[80, 300, 120, 100], [222, 318, 40, 82]]
    .flatMap(([x, y, w, h]) => [[x, y, w, h], [640 - x - w, y, w, h]])
    .map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000"/>`).join('');
  parts.push(`<defs><mask id="m-huecos" maskUnits="userSpaceOnUse" x="0" y="0" width="660" height="480"><rect width="660" height="480" fill="#fff"/>${huecos}</mask></defs>
  <g id="g-muros">
    <path class="dw" d="M${L} ${G}V260M${R} ${G}V260M310 ${G}V260M330 ${G}V260"/>
    <g mask="url(#m-huecos)">${hiladas.join('')}</g>
    <path class="dw" d="M46 258V132H594V258"/>
    <path class="dw" d="M320 258V132"/>
  </g>`);

  // 3. TECHO: losas, parapeto y pérgola
  parts.push(`<g id="g-techo">
    <path class="dw" d="M38 260h564v-10H38z"/>
    <path class="dw" d="M38 132h564v-12H38z"/>
    <path class="dw" d="M44 120v-10h552v10"/>
    <path class="dw" d="M580 262h44M580 270h44M624 262v70"/>
  </g>`);

  // 4. ABERTURAS: portón, puerta, ventanales y celosía (unidad A + espejo B)
  const unidad = (ox, flip) => {
    const X = (x) => (flip ? 640 - x : x) + ox;
    const rect = (x, y, w, h) => {
      const x0 = flip ? X(x + w) : X(x);
      return `M${x0} ${y}h${w}v${h}h-${w}z`;
    };
    let d = rect(80, 300, 120, 100);
    for (let y = 312; y < 400; y += 11) d += `M${Math.min(X(80), X(200))} ${y}h120`;
    d += rect(222, 318, 40, 82) + `M${flip ? X(230) : X(254)} 362v8`;
    d += rect(78, 160, 146, 80) + `M${X(151)} 160v80M${Math.min(X(78), X(224))} 222h146`;
    let lamas = '';
    for (let x = 240; x <= 296; x += 7) lamas += `M${X(x)} 148v102`;
    return `<path class="dw" d="${d}"/><path class="dw fina" d="${lamas}"/>`;
  };
  parts.push(`<g id="g-aberturas">${unidad(0, false)}${unidad(0, true)}</g>`);

  // 5. COTAS
  parts.push(`<g id="g-cotas" class="cotas">
    <path class="dw fina" d="M${L} 452H${R}M${L} 446v12M${R} 446v12"/>
    <text x="${(L + R) / 2}" y="470" text-anchor="middle">11.40</text>
    <path class="dw fina" d="M614 ${G}V120M608 ${G}h12M608 120h12"/>
    <text x="626" y="266" transform="rotate(-90 626 266)" text-anchor="middle">6.80</text>
  </g>`);

  return `<svg class="casa" viewBox="0 0 660 480" fill="none" stroke="currentColor" role="img" aria-labelledby="casa-t">
  <title id="casa-t">Fachada de un dúplex que se construye por etapas: cimientos, muros, techo y aberturas</title>
  ${parts.join('\n')}
</svg>`;
}

/* ------------------------------------------------------------------ */
/* Plano de manzana: cada lote es una obra                             */
/* ------------------------------------------------------------------ */
export function manzanaSVG(obras) {
  // lotes con anchos distintos para que no parezca una grilla perfecta
  const filas = [
    { y: 84, h: 186, anchos: [150, 176, 134] },
    { y: 290, h: 186, anchos: [176, 132, 152] },
  ];
  const lotes = [];
  filas.forEach((f) => {
    let x = 70;
    f.anchos.forEach((w) => {
      lotes.push({ x, y: f.y, w, h: f.h });
      x += w + 10;
    });
  });

  const lotesSVG = lotes.slice(0, obras.length).map((l, i) => {
    const o = obras[i];
    const top = i < 3; // la casa mira a la calle más cercana
    const cw = Math.round(l.w * 0.62), ch = Math.round(l.h * 0.4);
    const cx = l.x + (l.w - cw) / 2;
    const cy = top ? l.y + 18 : l.y + l.h - 18 - ch;
    const patioY = top ? cy + ch + 14 : l.y + 14;
    const arbol = (ax, ay, rr) => `<circle class="dw fina" cx="${ax}" cy="${ay}" r="${rr}"/><circle class="dw fina" cx="${ax}" cy="${ay}" r="${rr * 0.35}"/>`;
    return `<g class="lote" data-obra="${o.id}" tabindex="0" role="button" aria-label="${String(i + 1).padStart(2, '0')} ${o.nombre}, ${o.zona} ${o.anio}">
      <path class="lote-borde dw" d="M${l.x} ${l.y}h${l.w}v${l.h}h-${l.w}z"/>
      <rect class="lote-fill" x="${l.x}" y="${l.y}" width="${l.w}" height="${l.h}"/>
      <path class="dw" d="M${cx} ${cy}h${cw}v${ch}h-${cw}z"/>
      <path class="dw fina" d="M${cx} ${cy}l${cw} ${ch}M${cx + cw} ${cy}l-${cw} ${ch}"/>
      <path class="dw fina dash" d="M${l.x + 10} ${patioY}h${l.w - 20}"/>
      ${arbol(l.x + l.w - 26, top ? l.y + l.h - 30 : l.y + 34, 12)}
      <text class="lote-n" x="${l.x + 10}" y="${top ? l.y + l.h - 12 : l.y + l.h - 12}">${String(i + 1).padStart(2, '0')}</text>
    </g>`;
  }).join('');

  return `<svg class="manzana" viewBox="0 0 600 560" fill="none" stroke="currentColor">
  <g class="calles" aria-hidden="true">
    <path class="dw" d="M40 60H560M40 500H560M50 50V510M550 50V510"/>
    <path class="dw fina dash" d="M40 36H560M40 524H560M26 50V510M574 50V510"/>
    <text x="300" y="30" text-anchor="middle">CALLE LOS ALGARROBOS</text>
    <text x="300" y="544" text-anchor="middle">CALLE LOS ESPINILLOS</text>
    <path class="dw fina dash" d="M70 280H540"/>
  </g>
  <g class="norte" aria-hidden="true" transform="translate(512 96)">
    <circle class="dw fina" r="16"/><path class="dw" d="M0 -22L6 8L0 3L-6 8Z"/><text y="-28" text-anchor="middle">N</text>
  </g>
  ${lotesSVG}
</svg>`;
}

/* ------------------------------------------------------------------ */
/* Isotipo simplificado (reemplazar por el SVG oficial de Meridiano)   */
/* ------------------------------------------------------------------ */
export function logoSVG() {
  return `<svg class="logo-mark" viewBox="0 0 48 32" aria-hidden="true" fill="currentColor">
    <path d="M0 0h20l6 8v24H16V12H0z"/><path d="M22 0h20l6 8v24H38V12H26l-4-5z"/>
  </svg>`;
}
