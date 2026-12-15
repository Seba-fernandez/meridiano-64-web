# Meridiano 64 · Landing web (prototipo)

Landing de una página para **Meridiano 64**, desarrolladora de dúplex y casas en Manantiales y La Calera, Córdoba.
Concepto: **la web es una lámina de plano que se convierte en obra**. Terracota y carbón (su identidad de Instagram), líneas finas, coordenadas y texturas reales de ladrillo y hormigón.

> Prototipo para validar viabilidad. Fotos, testimonios y datos de obra son **de ejemplo** hasta que Meridiano entregue los reales (se cambian desde el panel).

## Cómo correrlo

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # genera /dist listo para subir
npm run preview    # prueba el build
```

Panel administrador: `http://localhost:5173/admin/` (link "Administrar" al pie del sitio).

## Estructura

```
meridiano-web/
├── index.html              # esqueleto; el contenido se inyecta en el build (HTML estático = SEO)
├── admin/index.html        # panel administrador
├── vite.config.js          # plugin que arma el HTML desde content.json (o Supabase)
├── src/
│   ├── data/content.json   # TODO el texto editable del sitio
│   ├── data/lqip.json      # placeholders borrosos de cada foto (generado)
│   ├── render/             # plantillas de cada sección + SVG dibujados por código
│   │   ├── sections.js
│   │   ├── svg.js          # casa por etapas, plano de manzana, isotipo
│   │   └── icons.js        # íconos Phosphor (light)
│   ├── styles/             # tokens.css · base.css · sections.css
│   ├── js/                 # menú, formulario, obras, navegación activa, vista previa
│   ├── anim/               # una animación anime.js por sección (carga diferida)
│   └── admin/              # lógica y estilos del panel
├── public/
│   ├── img/                # AVIF + WebP en varios anchos, láminas y texturas
│   ├── og.jpg              # imagen para compartir (1200x630)
│   └── favicon.svg, manifest.webmanifest, robots.txt, sitemap.xml
├── supabase/schema.sql     # tablas y seguridad para conectar el panel
├── tools/
│   ├── imagenes.mjs        # genera todas las variantes de imagen
│   └── lamina.py           # foto -> lámina de línea estilo Meridiano
└── docs/PASO-A-PASO.md     # cómo se hizo y qué sigue
```

## Recorrido de la página

| # | Sección | Qué busca | Formato | Animación |
| --- | --- | --- | --- | --- |
| 1 | Portada | "Quiero una casa así" | Foto a sangre + rótulo con chanfle (su placa de Instagram) | La lámina terracota se barre y aparece la obra; la grilla se traza; las coordenadas se calculan |
| 2 | Estudio | "Son gente seria" | Manifiesto editorial + maqueta | Renglones que aparecen uno por uno |
| 3 | Proceso | "Sé lo que va a pasar" | Scroll fijo: pasos + casa en SVG | La casa se construye con el scroll: cimientos, muros, techo, aberturas, cotas |
| 4 | Obras | "Lo hicieron de verdad" | Plano de manzana: cada lote es una obra + ficha | Calles y lotes se trazan; ficha con comparador lámina / foto |
| 5 | En obra | "Puedo comprar ahora" | Foto + línea de etapas | Etapa actual marcada |
| 6 | Servicios | "Tienen lo que necesito" | Piezas en aparejo + preguntas | - |
| 7 | Números | "Tienen trayectoria" | Cifras con textura de hormigón | Contador + cota que mide |
| 8 | Testimonios | "A otros les fue bien" | Notas con cinta sobre la mesa de dibujo | Caen y se asientan; se pueden arrastrar en desktop |
| 9 | Contacto | "Es fácil empezar" | Formulario + muro de ladrillo | El muro se levanta hilada por hilada; el último ladrillo es el botón de WhatsApp |

## Rendimiento y accesibilidad (Lighthouse mobile, build local)

Performance 96 · Accesibilidad 100 · Buenas prácticas 100 · SEO 100 · CLS 0 · TBT 0 ms.

- Imágenes AVIF/WebP con `srcset`, `width/height` y placeholder borroso: sin saltos de layout.
- Solo carga lo del primer pantallazo; cada animación se importa cuando su sección está a una pantalla.
- El barrido del hero es CSS puro: se ve completo aunque el JS tarde.
- Con "reducir movimiento" activado no hay animaciones; todo se ve en su estado final.
- Menú con `<dialog>` nativo (foco atrapado, Escape), skip link, un solo `h1`, contraste AA, formulario con errores anunciados.
- Modo oscuro automático según el sistema.

## Panel administrador

- **Sin configurar nada (modo local):** edita todo el contenido, lo guarda en el navegador, se ve con "Vista previa" y se publica con "Exportar content.json" (reemplazar `src/data/content.json` y volver a desplegar).
- **Con Supabase:** copiar `.env.example` a `.env`, completar URL y anon key, correr `supabase/schema.sql`. El panel pide login por link mágico, guarda en la base, muestra las consultas del formulario y, si hay `DEPLOY_HOOK_URL` cargada en Vercel, regenera el sitio al guardar a través de `api/redeploy.js`, que primero verifica que quien guarda sea editor. La URL del hook nunca llega al navegador.

## Deploy en Vercel

> Mientras sea prototipo, `vercel.json` manda `X-Robots-Tag: noindex` en todo el sitio para que Google no lo indexe. Sacar esa primera regla cuando Meridiano apruebe y se publique en su dominio.

Importar el repo, framework "Vite", build `npm run build`, salida `dist`. `vercel.json` ya define caché larga para imágenes y assets y `noindex` para `/admin/`.

## Antes de publicar (lo que falta de Meridiano)

- [ ] Logo oficial en SVG (el isotipo actual es una aproximación) y códigos de color exactos.
- [ ] Fotos originales en alta resolución de cada obra (reemplazan las de Unsplash, ver `CREDITOS.md`).
- [ ] Láminas de línea en vector de cada obra (reemplazan las generadas).
- [ ] Datos reales por obra: m², unidades, tipología.
- [ ] Teléfono, WhatsApp, mail, horario.
- [ ] Testimonios reales con permiso (desmarcar "ejemplo" en el panel).
- [ ] Dominio definitivo (actualizar `seo.url`, `robots.txt` y `sitemap.xml`).
