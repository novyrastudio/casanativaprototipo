-- Casa Nativa: estrutura para Supabase. Cole tudo no "SQL Editor" e execute uma vez.

create table public.administradores (
  usuario uuid primary key references auth.users (id) on delete cascade
);

create or replace function public.eh_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.administradores where usuario = auth.uid()) $$;

create table public.imoveis (
  id text primary key,
  publicado boolean not null default false,
  dados jsonb not null,
  atualizado timestamptz not null default now()
);

create table public.conteudo (
  id int primary key check (id = 1),
  dados jsonb not null
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  criado timestamptz not null default now(),
  status text not null default 'novo' check (status in ('novo', 'atendimento', 'concluido')),
  dados jsonb not null check (
    pg_column_size(dados) < 4000
    and length(coalesce(dados ->> 'nome', '')) between 2 and 80
    and length(coalesce(dados ->> 'telefone', '')) between 8 and 20
  )
);

alter table public.administradores enable row level security;
alter table public.imoveis enable row level security;
alter table public.conteudo enable row level security;
alter table public.leads enable row level security;

create policy "admin ve o proprio registro" on public.administradores for select to authenticated using (usuario = auth.uid());

create policy "publico le publicados" on public.imoveis for select using (publicado);
create policy "admin gerencia imoveis" on public.imoveis for all to authenticated using (public.eh_admin()) with check (public.eh_admin());

create policy "publico le conteudo" on public.conteudo for select using (true);
create policy "admin gerencia conteudo" on public.conteudo for all to authenticated using (public.eh_admin()) with check (public.eh_admin());

-- Visitantes só podem ENVIAR contatos; nunca ler.
create policy "visitante envia contato" on public.leads for insert to anon, authenticated with check (status = 'novo');
create policy "admin le contatos" on public.leads for select to authenticated using (public.eh_admin());
create policy "admin atualiza contatos" on public.leads for update to authenticated using (public.eh_admin()) with check (public.eh_admin());
create policy "admin exclui contatos" on public.leads for delete to authenticated using (public.eh_admin());

grant select on public.imoveis, public.conteudo to anon, authenticated;
grant insert, update, delete on public.imoveis, public.conteudo to authenticated;
grant insert on public.leads to anon, authenticated;
grant select, update, delete on public.leads to authenticated;
grant select on public.administradores to authenticated;

-- Fotos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 5242880, array['image/jpeg', 'image/webp', 'image/png']);
create policy "admin envia fotos" on storage.objects for insert to authenticated with check (bucket_id = 'fotos' and public.eh_admin());
create policy "admin apaga fotos" on storage.objects for delete to authenticated using (bucket_id = 'fotos' and public.eh_admin());

-- Depois de criar seu usuário em Authentication > Users, rode (trocando o e-mail):
-- insert into public.administradores select id from auth.users where email = 'voce@suaimobiliaria.com.br';
