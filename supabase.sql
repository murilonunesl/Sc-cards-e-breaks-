-- SC CARDS E BREAKS: estrutura inicial
-- Execute no SQL Editor do Supabase depois de revisar.
create table if not exists public.breaks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  price numeric(10,2) not null default 0,
  total_spots integer not null default 0,
  checklist_url text,
  image_url text,
  status text not null default 'draft'
    check (status in ('draft','open','closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.break_spots (
  id uuid primary key default gen_random_uuid(),
  break_id uuid not null references public.breaks(id) on delete cascade,
  spot_number integer not null,
  status text not null default 'available'
    check (status in ('available','reserved','paid')),
  created_at timestamptz not null default now(),
  unique (break_id, spot_number)
);

create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  price numeric(10,2) not null default 0,
  image_url text,
  status text not null default 'draft'
    check (status in ('draft','published','sold')),
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  break_spot_id uuid references public.break_spots(id),
  card_id uuid references public.cards(id),
  amount numeric(10,2) not null,
  payment_status text not null default 'pending'
    check (payment_status in ('pending','paid','cancelled','refunded')),
  payment_provider text,
  provider_payment_id text,
  created_at timestamptz not null default now(),
  check (
    (break_spot_id is not null and card_id is null)
    or (break_spot_id is null and card_id is not null)
  )
);

alter table public.breaks enable row level security;
alter table public.break_spots enable row level security;
alter table public.cards enable row level security;
alter table public.orders enable row level security;

-- Políticas públicas somente de leitura para conteúdo publicado/aberto.
create policy "Anyone can view open breaks" on public.breaks
for select using (status = 'open');
create policy "Anyone can view spots of open breaks" on public.break_spots
for select using (exists (
  select 1 from public.breaks b
  where b.id = break_spots.break_id and b.status = 'open'
));
create policy "Anyone can view published cards" on public.cards
for select using (status = 'published');

-- Pedidos não recebem políticas públicas: serão acessados pelo usuário
-- autenticado e por funções seguras no servidor, a configurar depois.
