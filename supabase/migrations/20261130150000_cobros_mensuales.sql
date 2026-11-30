-- Cobro mensual de los planes pagos y cancelación.
-- memberships.renews_at: hasta cuándo está pago el plan; unos días antes, el sitio pide el débito
-- del mes siguiente sobre la adhesión de Pay per TIC.
-- memberships.cancel_at_period_end: la socia canceló; el plan sigue hasta renews_at y después baja a
-- Inicio (gratis).
-- payments.period_end: el vencimiento que paga cada débito mensual (evita pedir dos veces el mismo mes).

alter table public.memberships
  add column if not exists renews_at timestamptz,
  add column if not exists cancel_at_period_end boolean not null default false;

comment on column public.memberships.renews_at is 'Hasta cuándo está pago el plan (planes pagos).';
comment on column public.memberships.cancel_at_period_end is 'La socia canceló: el plan sigue hasta renews_at y después pasa a Inicio.';

alter table public.payments add column if not exists period_end timestamptz;

comment on column public.payments.period_end is 'Vencimiento que paga el débito mensual (kind = recurring).';

create unique index if not exists payments_one_charge_per_period
  on public.payments (user_id, plan_id, period_end)
  where kind = 'recurring';

-- Activa o renueva un plan pago cuando Pay per TIC confirma el pago:
-- - Si ya tiene ese plan activo, suma un mes desde el vencimiento (o desde hoy, si ya pasó). Si lo
--   había cancelado y vuelve a pagar, la cancelación queda sin efecto.
-- - Si no, cierra la membresía activa y abre la nueva, paga por un mes.
create or replace function public.activate_paid_membership(target uuid, plan text, subscription text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.memberships
  set
    subscription_id = coalesce(subscription, subscription_id),
    renews_at = greatest(coalesce(renews_at, now()), now()) + interval '1 month',
    cancel_at_period_end = false
  where user_id = target and status = 'active' and plan_id = plan;

  if found then
    return;
  end if;

  update public.memberships
  set status = 'canceled', ends_at = now()
  where user_id = target and status = 'active';

  insert into public.memberships (user_id, plan_id, subscription_id, renews_at)
  values (target, plan, subscription, now() + interval '1 month');
end;
$$;

revoke execute on function public.activate_paid_membership(uuid, text, text) from public, anon, authenticated;
grant execute on function public.activate_paid_membership(uuid, text, text) to service_role;

-- Baja a Inicio (gratis): al terminar el período de una cancelación o si no se pudo cobrar el mes.
create or replace function public.downgrade_to_free(target uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.memberships m
  set status = 'expired', ends_at = now()
  from public.plans p
  where m.user_id = target and m.status = 'active' and p.id = m.plan_id and coalesce(p.price_ars, 0) > 0;

  if not exists (select 1 from public.memberships where user_id = target and status = 'active') then
    insert into public.memberships (user_id, plan_id) values (target, 'gratis');
  end if;
end;
$$;

revoke execute on function public.downgrade_to_free(uuid) from public, anon, authenticated;
grant execute on function public.downgrade_to_free(uuid) to service_role;

-- Las membresías pagas sin renews_at (p. ej. asignadas a mano desde el panel o por una empresa) no se
-- cobran ni se bajan solas: el cobro mensual solo mira las que tienen vencimiento.
