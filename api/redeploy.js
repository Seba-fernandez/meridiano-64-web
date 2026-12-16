// api/redeploy.js — Función serverless de Vercel.
// Regenera el sitio después de que un editor guarda en el panel.
//
// La URL del Deploy Hook vive SOLO acá, en la variable de servidor DEPLOY_HOOK_URL
// (sin prefijo VITE_, así nunca llega al navegador). Vercel la trata como una
// contraseña: cualquiera que la tenga puede desplegar el proyecto.
// https://vercel.com/docs/deploy-hooks#security
//
// Solo dispara el hook si quien llama es un editor: se verifica su sesión de
// Supabase y se le pregunta a la base con la función es_editor() (la misma que
// usan las políticas de RLS).

const SB_URL = process.env.VITE_SUPABASE_URL;
const SB_KEY = process.env.VITE_SUPABASE_ANON_KEY;
const HOOK = process.env.DEPLOY_HOOK_URL;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido' });
  }
  if (!HOOK || !SB_URL || !SB_KEY) {
    // Sin hook configurado no es un error: el panel guarda igual y avisa.
    return res.status(501).json({ error: 'Deploy hook no configurado' });
  }

  const auth = String(req.headers.authorization || '');
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token || token.length > 4096) return res.status(401).json({ error: 'Falta la sesión' });

  try {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/es_editor`, {
      method: 'POST',
      headers: { apikey: SB_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: '{}',
    });
    if (r.status === 401 || r.status === 403) return res.status(401).json({ error: 'Sesión vencida' });
    if (!r.ok) return res.status(502).json({ error: 'No se pudo verificar la sesión' });
    const esEditor = await r.json();
    if (esEditor !== true) return res.status(403).json({ error: 'Sin permiso' });

    const d = await fetch(HOOK, { method: 'POST' });
    if (!d.ok) return res.status(502).json({ error: 'Vercel no aceptó el deploy' });
    return res.status(202).json({ ok: true });
  } catch {
    return res.status(502).json({ error: 'No se pudo regenerar el sitio' });
  }
}
