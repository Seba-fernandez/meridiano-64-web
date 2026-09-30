# Paso a paso: cómo se armó el prototipo

Orden de prioridad seguido: referencias y ADN primero, diseño después, código al final.

## 1. ADN de la marca (Instagram @meridiano.64)

- Relevado con Claude en Chrome: 18 publicaciones, bio "Desarrollos con Identidad. Córdoba, ARG."
- Son **desarrolladores y constructores** de dúplex y casas (venden unidades, no solo proyectan).
- Obras: Terrazas Homes L9 (2026), Colinas Homes (2025), Solares Homes (2024), Nativa Homes (2024, La Calera), Quebrada Homes (2023), Solares Ch. Homes (2022) y un dúplex en obra en Rincones de Manantiales.
- Identidad: terracota + carbón, láminas con la perspectiva a trazo y coordenadas, placa negra con esquina en chanfle.
- Decisión: la web usa esos mismos recursos. Nada de glass: texturas reales de obra.

## 2. Referencias

- Eladio Dieste (Awwwards, agosto 2026): ladrillo, rioplatense, transiciones sobrias. Referencia principal de tono.
- Studio X: paleta de 2 colores, navegación poco común.
- 8848 architectural studio: one-page minimalista con tipografía fuerte.
- Técnica para escanear referencias: plugin html.to.design en Figma (importa la web como capas y estilos).

## 3. Sistema de diseño

| Token | Valor | Uso |
| --- | --- | --- |
| Papel | #E7E6E1 | Fondo (gris frío, no crema) |
| Carbón | #1B1B1B | Texto, rótulos, contacto |
| Terracota | #C4845A | Marca, láminas, acentos |
| Terracota texto | #8A4B27 | Terracota legible en texto chico |

- Tipografía: Archivo variable (eje de ancho: títulos anchos tipo cartel de obra) + IBM Plex Mono para coordenadas y cotas. Autoalojadas.
- Esquinas: todo recto. Líneas de 1 px. Grano de papel en una sola capa fija.
- Componentes firma: botón ladrillo (cara real de ladrillo, junta de mortero, se asienta al click), link con cota, rótulo con chanfle, carátula de plano en el footer.

## 4. Imágenes

- Fotos provisorias de Unsplash elegidas por parecido con las obras de Meridiano (ver `CREDITOS.md`).
- `tools/imagenes.mjs` genera AVIF + WebP en 3 o 4 anchos, JPG de respaldo y placeholders borrosos.
- `tools/lamina.py` convierte cada foto en una lámina estilo Meridiano (trazo negro sobre terracota) con OpenCV: filtro bilateral, bordes Canny y sombreado tipo lápiz.
- Texturas: caras sueltas de ladrillo (botón y muro) y hormigón (números y servicios), recortadas de fotos reales.

## 5. Vectores animados (dibujados por código en `src/render/svg.js`)

- **Casa por etapas:** fachada de dúplex con grupos `cimientos`, `muros` (hiladas de ladrillo con máscara en los vanos), `techo`, `aberturas` y `cotas`.
- **Plano de manzana:** calles, 6 lotes de anchos distintos, huella de cada casa, árboles y norte. Cada lote es un botón accesible.
- Todo es trazo, así anime.js lo "dibuja" con `svg.createDrawable`.

## 6. Animaciones (anime.js v4)

| Sección | Técnica | Por qué |
| --- | --- | --- |
| Hero | Barrido CSS + `createDrawable` + `scrambleText` | Del plano a la obra en el primer segundo |
| Cotas | `createDrawable` al entrar | Separan secciones como un plano |
| Estudio | `splitText` por líneas | Lectura pausada del manifiesto |
| Proceso | `createTimeline` + `onScroll({ sync })` | La obra avanza con el scroll |
| Obras | Timeline de trazado | Mensura del terreno |
| Números | Contador + cota | Medir la trayectoria |
| Testimonios | Caída con `outBack` + `createDraggable` | Notas reales sobre la mesa |
| Contacto | Stagger por hilada | El muro se levanta; el último ladrillo es el botón |

Reglas: solo `transform`, `opacity` y trazo; cada módulo se importa cuando falta una pantalla para verlo; con "reducir movimiento" no se carga ninguno.

## 7. Responsive

- Desktop 1024+: menú visible, proceso con scroll fijo, obras en 2 columnas.
- Tablet y mobile: menú hamburguesa que abre un panel lateral translúcido (84 % del ancho) y deja ver el hero; proceso sin scroll fijo; testimonios con swipe.
- `100svh`, `safe-area-inset` para iPhone, zonas táctiles de 44 px o más.

## 8. SEO y metadatos

Title, description, canonical, Open Graph y Twitter con imagen 1200x630, JSON-LD (`HomeAndConstructionBusiness` + `FAQPage`), `robots.txt`, `sitemap.xml`, manifest y favicon. El HTML sale estático del build, con todo el contenido indexable.

## 9. Panel administrador

Editor generado a partir de `content.json`: cada texto, lista y foto se edita sin tocar código. Modo local (vista previa + exportar JSON) o conectado a Supabase (login por link mágico, consultas recibidas, deploy hook).

## 10. Verificación

- Capturas en 1440 px, 390 px (iPhone) y modo oscuro.
- Lighthouse mobile: 96 / 100 / 100 / 100.
- Prueba del flujo admin → vista previa.

## Qué sigue

1. Reunión con Meridiano: mostrar el prototipo y pedir el material de la lista del README.
2. Pasar el diseño a Figma (moodboard + sistema + pantallas) para la ronda de cambios.
3. Reemplazar fotos, láminas, logo y datos.
4. Conectar Supabase y Vercel; dominio propio.
