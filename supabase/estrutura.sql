-- CHICATELIER: tabelas, segurança (RLS) e armazenamento das fotos. Pode ser executado mais de uma vez.
create table if not exists public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.admins enable row level security;  -- sem regras: ninguém lê ou altera pelo site

create or replace function public.eh_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins a where a.user_id = auth.uid()) $$;

create table if not exists public.categorias (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  nome text not null, descricao text not null default '', ordem int not null default 50, ativa boolean not null default true
);
create table if not exists public.produtos (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  tipo text not null default 'produto' check (tipo in ('produto','servico')),
  categoria text references public.categorias(id) on update cascade,
  grupo text check (grupo in ('bordado','ajuste')),
  nome text not null, descricao text not null default '', caracteristicas text not null default '',
  modelos jsonb not null default '[]', tamanhos jsonb not null default '[]', personalizacao text not null default '',
  preco numeric(10,2) check (preco > 0),
  disponibilidade text not null default 'encomenda' check (disponibilidade in ('pronta','encomenda')),
  publicado boolean not null default true, destaque boolean not null default false, ordem int not null default 50,
  imagens jsonb not null default '[]',
  atualizado_em timestamptz not null default now()
);
create table if not exists public.configuracoes (chave text primary key, valor jsonb not null);

alter table public.categorias enable row level security;
alter table public.produtos enable row level security;
alter table public.configuracoes enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.categorias, public.produtos, public.configuracoes to anon, authenticated;
grant insert, update, delete on public.categorias, public.produtos, public.configuracoes to authenticated;
grant execute on function public.eh_admin() to anon, authenticated;

drop policy if exists ler on public.categorias;
create policy ler on public.categorias for select using (ativa or public.eh_admin());
drop policy if exists ler on public.produtos;
create policy ler on public.produtos for select using (publicado or public.eh_admin());
drop policy if exists ler on public.configuracoes;
create policy ler on public.configuracoes for select using (true);

do $$
declare t text;
begin
  foreach t in array array['categorias','produtos','configuracoes'] loop
    execute format('drop policy if exists criar on public.%I', t);
    execute format('drop policy if exists alterar on public.%I', t);
    execute format('drop policy if exists apagar on public.%I', t);
    execute format('create policy criar on public.%I for insert to authenticated with check (public.eh_admin())', t);
    execute format('create policy alterar on public.%I for update to authenticated using (public.eh_admin()) with check (public.eh_admin())', t);
    execute format('create policy apagar on public.%I for delete to authenticated using (public.eh_admin())', t);
  end loop;
end $$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 5242880, array['image/webp','image/jpeg','image/png'])
on conflict (id) do nothing;

drop policy if exists fotos_admin on storage.objects;
create policy fotos_admin on storage.objects for all to authenticated
  using (bucket_id = 'fotos' and public.eh_admin()) with check (bucket_id = 'fotos' and public.eh_admin());
