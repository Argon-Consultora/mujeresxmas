-- Cobros de los planes pagos con Pay per TIC.
-- payments: cada pago que el sitio le pide a Pay per TIC (el primero, que adhiere la tarjeta, y los
-- débitos mensuales siguientes), con el estado que confirma la API.
-- memberships.subscription_id: la adhesión de Pay per TIC con la que se cobran los meses siguientes.
-- Las altas y cambios los hace solo el servidor (clave secreta), después de confirmar el pago con la API.

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  plan_id text not null references public.plans (id),
  -- Identificador único que el sitio le manda a Pay per TIC (external_transaction_id)
  external_transaction_id text not null unique,
  -- Id del pago en Pay per TIC, cuando ya fue creado
  provider_payment_id text unique,
  -- first: primer mes (formulario de pago y adhesión); recurring: débito sobre la adhesión
  kind text not null default 'first' check (kind in ('first', 'recurring')),
  amount numeric(12, 2) not null check (amount > 0),
  -- Estado de Pay per TIC: pending, issued, approved, rejected, cancelled, refunded, etc.
  status text not null default 'pending',
  status_detail text,
  form_url text,
  subscription_id text,
  paid_at timestamptz,
  -- Cuándo se activó el plan por este pago (evita activarlo dos veces si llegan varios avisos)
  applied_at timestamptz,
  -- Última respuesta de la API, para revisar casos raros
  provider_data jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.payments is 'Pagos de los planes con Pay per TIC; el estado se confirma siempre con la API.';

create index payments_user_id_idx on public.payments (user_id, created_at desc);

create trigger payments_set_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

alter table public.payments enable row level security;

-- Solo lectura: cada usuaria sus pagos, las administradoras todos. Sin políticas de escritura:
-- el servidor escribe con la clave secreta.
create policy "Cada usuaria ve sus pagos"
  on public.payments for select
  to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

alter table public.memberships add column if not exists subscription_id text;

comment on column public.memberships.subscription_id is 'Adhesión de Pay per TIC con la que se cobran los meses siguientes.';

-- Activa un plan pago para una usuaria: cierra la membresía activa y abre la nueva. La usa solo
-- el servidor (service_role) cuando Pay per TIC confirma el pago.
create or replace function public.activate_paid_membership(target uuid, plan text, subscription text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.memberships
  set status = 'canceled', ends_at = now()
  where user_id = target and status = 'active' and plan_id <> plan;

  update public.memberships
  set subscription_id = coalesce(subscription, subscription_id)
  where user_id = target and status = 'active' and plan_id = plan;

  if not found then
    insert into public.memberships (user_id, plan_id, subscription_id)
    values (target, plan, subscription);
  end if;
end;
$$;

revoke execute on function public.activate_paid_membership(uuid, text, text) from public, anon, authenticated;
grant execute on function public.activate_paid_membership(uuid, text, text) to service_role;
