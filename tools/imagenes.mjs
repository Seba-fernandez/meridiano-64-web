// Genera todas las imágenes del sitio a partir de /raw.
// - Variantes responsive AVIF + WebP (+ JPG de respaldo en un solo ancho)
// - Láminas de línea (foto -> trazo negro sobre terracota) con tools/lamina.py
// - Texturas de ladrillo y hormigón en tiles chicos
// - Placeholder borroso (LQIP) en base64 -> src/data/lqip.json
// Uso: npm run imagenes
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';

const OUT = 'public/img';
mkdirSync(`${OUT}/laminas`, { recursive: true });
mkdirSync('src/data', { recursive: true });

// clave del archivo en /raw -> nombre en el sitio, anchos, recorte opcional
const FOTOS = [
  { raw: 'q', name: 'hero', widths: [640, 1024, 1600, 2400] },
  { raw: 'b', name: 'obra-terrazas', widths: [480, 800, 1200, 1600], lamina: true },
  { raw: 'u', name: 'obra-colinas', widths: [480, 800, 1200, 1600], lamina: true },
  { raw: 'f', name: 'obra-solares', widths: [480, 800, 1200, 1600], lamina: true },
  { raw: 's', name: 'obra-nativa', widths: [480, 800, 1200, 1600], lamina: true },
  { raw: 't', name: 'obra-quebrada', widths: [480, 800, 1200, 1600], lamina: true },
  { raw: 'a', name: 'obra-solares-ch', widths: [480, 800, 1200, 1600], lamina: true },
  { raw: 'r', name: 'en-obra', widths: [480, 800, 1200] },
  { raw: 'B', name: 'estudio-maqueta', widths: [480, 800, 1200] },
  { raw: 'y', name: 'detalle-ladrillo', widths: [480, 800, 1200] },
  { raw: 'o', name: 'interior', widths: [480, 800, 1200] },
];

const lqip = {};
for (const f of FOTOS) {
  const src = `raw/${f.raw}.jpg`;
  for (const w of f.widths) {
    const base = sharp(src).resize({ width: w, withoutEnlargement: true });
    await base.clone().avif({ quality: 52, effort: 5 }).toFile(`${OUT}/${f.name}-${w}.avif`);
    await base.clone().webp({ quality: 72 }).toFile(`${OUT}/${f.name}-${w}.webp`);
  }
  const mid = f.widths[Math.min(1, f.widths.length - 1)];
  await sharp(src).resize({ width: mid }).jpeg({ quality: 74, mozjpeg: true }).toFile(`${OUT}/${f.name}-${mid}.jpg`);
  const meta = await sharp(src).metadata();
  const tiny = await sharp(src).resize(24).blur(1.2).webp({ quality: 40 }).toBuffer();
  lqip[f.name] = { ratio: +(meta.width / meta.height).toFixed(4), src: `data:image/webp;base64,${tiny.toString('base64')}` };

  if (f.lamina) {
    const png = `raw/lamina-${f.name}.png`;
    if (!existsSync(png)) execFileSync('python3', ['tools/lamina.py', src, png, '1600']);
    for (const w of [800, 1200]) {
      await sharp(png).resize({ width: w }).avif({ quality: 55 }).toFile(`${OUT}/laminas/${f.name}-${w}.avif`);
      await sharp(png).resize({ width: w }).webp({ quality: 74 }).toFile(`${OUT}/laminas/${f.name}-${w}.webp`);
    }
  }
  console.log('✓', f.name);
}

// Texturas: recorte de 512px, tileable suficiente para bandas chicas
await sharp('raw/l.jpg').extract({ left: 600, top: 400, width: 900, height: 600 }).resize(512).avif({ quality: 50 }).toFile(`${OUT}/tex-ladrillo.avif`);
await sharp('raw/l.jpg').extract({ left: 600, top: 400, width: 900, height: 600 }).resize(512).webp({ quality: 70 }).toFile(`${OUT}/tex-ladrillo.webp`);
// hormigón: pared plana de la foto de obra en construcción, en gris neutro
const hormigon = () => sharp('raw/r.jpg').extract({ left: 150, top: 2750, width: 720, height: 720 }).resize(512).grayscale().normalise().modulate({ brightness: 1.02 });
await hormigon().avif({ quality: 50 }).toFile(`${OUT}/tex-hormigon.avif`);
await hormigon().webp({ quality: 70 }).toFile(`${OUT}/tex-hormigon.webp`);
// caras de ladrillo sueltas para el botón y el muro de contacto
const caras = [{ left: 1126, top: 826, width: 252, height: 58 }, { left: 1262, top: 996, width: 256, height: 58 }];
for (const [i, c] of caras.entries()) {
  const b = () => sharp('raw/l.jpg').extract(c).modulate({ saturation: 0.78, brightness: 0.93 }).resize(560, 129, { kernel: 'lanczos3' }).sharpen();
  await b().avif({ quality: 55 }).toFile(`${OUT}/tex-cara-${i + 1}.avif`);
  await b().webp({ quality: 78 }).toFile(`${OUT}/tex-cara-${i + 1}.webp`);
}

// Imagen para compartir (Open Graph) 1200x630
await sharp('raw/q.jpg').resize(1200, 630, { fit: 'cover' })
  .composite([{ input: Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="430" width="620" height="200" fill="#1B1B1B"/><path d="M620 430 L700 510 L700 630 L620 630Z" fill="#1B1B1B"/>
    <text x="48" y="505" font-family="Arial, sans-serif" font-size="54" fill="#C4845A">Meridiano 64</text>
    <text x="48" y="570" font-family="Arial, sans-serif" font-size="30" fill="#E9E3D8">Desarrollos con identidad · Córdoba</text></svg>`), top: 0, left: 0 }])
  .jpeg({ quality: 80 }).toFile('public/og.jpg');

writeFileSync('src/data/lqip.json', JSON.stringify(lqip, null, 2));
console.log('Listo: imágenes en public/img');
