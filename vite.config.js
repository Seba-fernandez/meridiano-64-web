import { defineConfig, loadEnv } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Plugin propio: arma el HTML estático con el contenido (src/data/content.json).
// Si hay Supabase configurado en .env, toma el contenido publicado desde ahí.
function meridianoHTML(env) {
  async function cargarContenido() {
    const local = JSON.parse(readFileSync('src/data/content.json', 'utf8'));
    if (!env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_ANON_KEY) return local;
    try {
      const r = await fetch(`${env.VITE_SUPABASE_URL}/rest/v1/sitio?id=eq.1&select=data`, {
        headers: { apikey: env.VITE_SUPABASE_ANON_KEY, Authorization: `Bearer ${env.VITE_SUPABASE_ANON_KEY}` },
      });
      const [fila] = await r.json();
      return fila?.data ? { ...local, ...fila.data } : local;
    } catch {
      console.warn('[meridiano] No se pudo leer Supabase, uso content.json');
      return local;
    }
  }
  return {
    name: 'meridiano-html',
    async transformIndexHtml(html, ctx) {
      if (!ctx.path.endsWith('/index.html') || ctx.path.includes('admin')) return html;
      // import fresco en cada request para ver cambios en dev
      const t = Date.now();
      const s = await import(`${pathToFileURL(resolve('src/render/sections.js')).href}?t=${t}`);
      const c = await cargarContenido();
      const lqip = JSON.parse(readFileSync('src/data/lqip.json', 'utf8'));
      return html
        .replace('<!--@head-->', s.head(c))
        .replace('<!--@header-->', s.header(c))
        .replace('<!--@main-->', s.main(c, lqip))
        .replace('<!--@footer-->', s.footer(c));
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [meridianoHTML(env)],
    build: {
      target: 'es2022',
      cssMinify: true,
      rollupOptions: {
        input: { main: resolve('index.html'), admin: resolve('admin/index.html') },
      },
    },
  };
});
