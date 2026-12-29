-- Herramientas para emprender que cargan las administradoras: un link o una página HTML (por ejemplo,
-- las que se arman con IA). Mismo criterio que las propuestas de Bienestar: las administradoras
-- gestionan todo y lo publicado lo ve cualquier usuaria registrada, desde el plan gratis.

create table public.community_tools (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 80),
  -- "presupuesto" y "ganancia" son las direcciones de las dos herramientas propias del sitio
  slug text not null unique check (
    slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    and char_length(slug) <= 80
    and slug not in ('presupuesto', 'ganancia')
  ),
  accent text check (char_length(accent) <= 40),
  description text check (char_length(description) <= 200),
  action_label text check (char_length(action_label) <= 30),
  tone text not null default 'green' check (tone in ('green', 'pink')),
  -- link: abre otra página. file: página HTML del bucket, que se muestra dentro del sitio
  kind text not null default 'link' check (kind in ('link', 'file')),
  url text check (url ~ '^https://[^[:space:]]+$' and char_length(url) <= 500),
  -- Rutas dentro del bucket "herramientas"
  file_path text,
  cover_path text,
  status public.content_status not null default 'draft',
  -- Con una fecha futura, la herramienta aparece sola ese día
  published_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint community_tools_published_complete check (
    status <> 'published'
    or (
      published_at is not null
      and description is not null
      and ((kind = 'link' and url is not null) or (kind = 'file' and file_path is not null))
    )
  )
);

comment on table public.community_tools is 'Herramientas para emprender cargadas desde el panel, para usuarias registradas.';

create trigger community_tools_set_updated_at
  before update on public.community_tools
  for each row execute function public.set_updated_at();

alter table public.community_tools enable row level security;

create policy "Herramientas visibles para usuarias registradas"
  on public.community_tools for select
  to authenticated
  using (status = 'published' and published_at <= now());

create policy "Administradoras gestionan herramientas"
  on public.community_tools for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ─── Archivos ────────────────────────────────────────────────────────────────────────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'herramientas',
  'herramientas',
  false,
  5242880, -- 5 MB
  array['text/html', 'image/jpeg', 'image/png', 'image/webp']
);

create policy "Herramientas: usuarias registradas ven los archivos publicados"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'herramientas'
    and exists (
      select 1
      from public.community_tools t
      where storage.objects.name in (t.file_path, t.cover_path)
    )
  );

create policy "Herramientas: administradoras ven los archivos"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'herramientas' and (select public.is_admin()));

create policy "Herramientas: administradoras suben archivos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'herramientas' and (select public.is_admin()));

create policy "Herramientas: administradoras reemplazan archivos"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'herramientas' and (select public.is_admin()));

create policy "Herramientas: administradoras borran archivos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'herramientas' and (select public.is_admin()));
