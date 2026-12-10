-- El plan gratuito se llama Inicio (pedido de la clienta). El beneficio de Crecer que lo nombra
-- se actualiza también.

update public.plans
set name = 'Inicio'
where id = 'gratis';

update public.plans
set features = array_replace(features, 'Todo lo que incluye Comunidad', 'Todo lo que incluye Inicio')
where id = 'crecimiento';
