// Formulario de contacto: validación accesible + envío.
// Si hay Supabase configurado guarda la consulta en la tabla "consultas";
// si no, abre WhatsApp con el mensaje armado (el sitio funciona sin backend).
export function initForm() {
  const form = document.querySelector('[data-form]');
  if (!form) return;
  const estado = form.querySelector('.form-estado');

  // "Pedir disponibilidad" preselecciona el motivo
  document.querySelectorAll('[data-motivo]').forEach((a) =>
    a.addEventListener('click', () => { form.motivo.value = a.dataset.motivo; })
  );

  const reglas = {
    nombre: (v) => (v.trim().length >= 2 ? '' : 'Escribí tu nombre.'),
    contacto: (v) => {
      const s = v.trim();
      if (!s) return 'Dejanos un WhatsApp o un mail para responderte.';
      const mail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
      const tel = s.replace(/\D/g, '').length >= 8;
      return mail || tel ? '' : 'Revisá el dato: tiene que ser un mail o un teléfono.';
    },
  };
  const validar = (campo) => {
    const msg = reglas[campo.name]?.(campo.value) ?? '';
    campo.setAttribute('aria-invalid', msg ? 'true' : 'false');
    const err = document.getElementById(campo.getAttribute('aria-describedby'));
    if (err) err.textContent = msg;
    return !msg;
  };
  Object.keys(reglas).forEach((n) => form[n].addEventListener('blur', () => validar(form[n])));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const ok = Object.keys(reglas).map((n) => validar(form[n])).every(Boolean);
    if (!ok) { form.querySelector('[aria-invalid="true"]')?.focus(); return; }
    const datos = Object.fromEntries(new FormData(form));
    estado.className = 'form-estado';
    estado.textContent = 'Enviando...';
    const url = import.meta.env.VITE_SUPABASE_URL, key = import.meta.env.VITE_SUPABASE_ANON_KEY;
    try {
      if (url && key) {
        const r = await fetch(`${url}/rest/v1/consultas`, {
          method: 'POST',
          headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
          body: JSON.stringify(datos),
        });
        if (!r.ok) throw new Error(r.status);
        estado.classList.add('ok');
        estado.textContent = '¡Gracias! Recibimos tu consulta y te respondemos dentro de las 24 h hábiles.';
        form.reset();
      } else {
        const wa = document.querySelector('.ladrillo.ultimo')?.href.split('?')[0];
        const txt = `Hola Meridiano 64, soy ${datos.nombre}. Me interesa: ${form.motivo.selectedOptions[0].text}. ${datos.mensaje || ''} Contacto: ${datos.contacto}`;
        estado.classList.add('ok');
        estado.textContent = 'Listo. Abrimos WhatsApp con tu consulta armada para que la envíes.';
        if (wa) window.open(`${wa}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
      }
    } catch {
      estado.textContent = 'No pudimos enviar la consulta. Probá de nuevo o escribinos por WhatsApp.';
    }
  });
}
