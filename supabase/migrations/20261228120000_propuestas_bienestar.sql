-- Propuestas de Bienestar: cada quincena, un video y una actividad, siempre con el mismo formato.
-- Las administradoras cargan y editan todo (is_admin()). Lo publicado cuya fecha ya llegó lo ve
-- cualquier usuaria registrada, desde el plan gratis. Sin sesión no se ve nada, ni los archivos.

create table public.wellness_proposals (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  summary text check (char_length(summary) <= 300),
  professional text check (char_length(professional) <= 120),
  -- Quincena a la que corresponde
  year smallint not null check (year between 2020 and 2100),
  month smallint not null check (month between 1 and 12),
  half smallint not null check (half in (1, 2)),
  -- Rutas dentro del bucket "bienestar"
  cover_path text,
  video_path text,
  video_seconds integer check (video_seconds > 0),
  video_label text check (char_length(video_label) <= 60),
  pdf_path text,
  activity_intro text check (char_length(activity_intro) <= 600),
  questions text[] not null default '{}' check (cardinality(questions) <= 20),
  status public.content_status not null default 'draft',
  -- Con una fecha futura, la propuesta aparece sola ese día
  published_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Para publicar tiene que estar el video, su portada y la actividad (en preguntas o en PDF)
  constraint wellness_proposals_published_complete check (
    status <> 'published'
    or (
      published_at is not null
      and cover_path is not null
      and video_path is not null
      and (pdf_path is not null or cardinality(questions) > 0)
    )
  )
);

comment on table public.wellness_proposals is 'Propuestas quincenales de Bienestar (video y actividad), para usuarias registradas.';

-- Una sola propuesta publicada por quincena (los borradores se pueden repetir)
create unique index wellness_proposals_period_key
  on public.wellness_proposals (year, month, half)
  where status = 'published';

create trigger wellness_proposals_set_updated_at
  before update on public.wellness_proposals
  for each row execute function public.set_updated_at();

alter table public.wellness_proposals enable row level security;

create policy "Propuestas de bienestar visibles para usuarias registradas"
  on public.wellness_proposals for select
  to authenticated
  using (status = 'published' and published_at <= now());

create policy "Administradoras gestionan propuestas de bienestar"
  on public.wellness_proposals for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ─── Archivos ────────────────────────────────────────────────────────────────────────────

-- Bucket privado: los archivos se abren solo con links firmados que vencen.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'bienestar',
  'bienestar',
  false,
  52428800, -- 50 MB, el máximo por archivo del plan gratis de Supabase
  array['video/mp4', 'application/pdf', 'image/jpeg', 'image/png', 'image/webp']
);

-- La consulta respeta las políticas de la tabla: solo cuentan las propuestas que la usuaria puede ver
create policy "Bienestar: usuarias registradas ven los archivos publicados"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'bienestar'
    and exists (
      select 1
      from public.wellness_proposals p
      where storage.objects.name in (p.cover_path, p.video_path, p.pdf_path)
    )
  );

create policy "Bienestar: administradoras ven los archivos"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'bienestar' and (select public.is_admin()));

create policy "Bienestar: administradoras suben archivos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'bienestar' and (select public.is_admin()));

create policy "Bienestar: administradoras reemplazan archivos"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'bienestar' and (select public.is_admin()));

create policy "Bienestar: administradoras borran archivos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'bienestar' and (select public.is_admin()));
