-- Esquema de Supabase para el sitio de Meridiano 64
-- Pegar en: Supabase > SQL Editor > New query > Run

-- 1. Contenido del sitio (una sola fila con todo el JSON editable)
create table if not exists public.sitio (
  id int primary key default 1 check (id = 1),
  data jsonb not null,
  actualizado timestamptz default now()
);

-- 2. Consultas que llegan desde el formulario
create table if not exists public.consultas (
  id bigint generated always as identity primary key,
  creado timestamptz default now(),
  nombre text not null check (char_length(nombre) between 2 and 120),
  contacto text not null check (char_length(contacto) between 5 and 160),
  motivo text,
  mensaje text check (char_length(mensaje) <= 2000)
);

-- 3. Quién puede editar: solo estos mails (reemplazar por los del estudio)
create table if not exists public.editores (email text primary key);
insert into public.editores (email) values ('hola@meridiano64.com.ar') on conflict do nothing;

create or replace function public.es_editor() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from editores where email = auth.jwt() ->> 'email');
$$;

-- 4. Seguridad por filas
alter table public.sitio enable row level security;
alter table public.consultas enable row level security;
alter table public.editores enable row level security;

-- el sitio es público para leer; solo editores escriben
create policy "sitio lectura publica" on public.sitio for select using (true);
create policy "sitio escribe editor" on public.sitio for insert with check (public.es_editor());
create policy "sitio actualiza editor" on public.sitio for update using (public.es_editor());

-- cualquiera puede enviar una consulta; solo editores las leen
create policy "consultas enviar" on public.consultas for insert with check (true);
create policy "consultas leer editor" on public.consultas for select using (public.es_editor());

-- 5. Auth: en Authentication > Providers > Email, dejar activo "Magic Link"
--    y en Authentication > URL Configuration agregar https://TU-DOMINIO/admin/ como Redirect URL.
--    Crear los usuarios del estudio en Authentication > Users (Invite user).
