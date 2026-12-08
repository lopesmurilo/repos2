-- ============================================================================
-- Radar Urbano (MVP Híbrido) — Schema Inicial + Políticas RLS (Supabase)
-- Execute este script no SQL Editor do seu projeto no Supabase.
-- ============================================================================

create table if not exists public.ocorrencias (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  titulo text not null,
  descricao text,
  categoria text not null default 'Infraestrutura',
  status text not null default 'Aberto',
  latitude double precision,
  longitude double precision,
  foto_url text,
  created_at timestamptz not null default now()
);

-- Ativar Row Level Security (RLS)
alter table public.ocorrencias enable row level security;

-- Política 1: Usuários autenticados podem visualizar todas as ocorrências do feed
drop policy if exists "Leitura de ocorrencias para autenticados" on public.ocorrencias;
create policy "Leitura de ocorrencias para autenticados"
  on public.ocorrencias
  for select
  to authenticated
  using (true);

-- Política 2: Usuário só pode inserir ocorrências vinculadas ao próprio user_id
drop policy if exists "Insercao apenas do proprio usuario" on public.ocorrencias;
create policy "Insercao apenas do proprio usuario"
  on public.ocorrencias
  for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Política 3: Usuário só pode atualizar suas próprias ocorrências
drop policy if exists "Atualizacao apenas do proprio usuario" on public.ocorrencias;
create policy "Atualizacao apenas do proprio usuario"
  on public.ocorrencias
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Política 4: Usuário só pode excluir suas próprias ocorrências
drop policy if exists "Exclusao apenas do proprio usuario" on public.ocorrencias;
create policy "Exclusao apenas do proprio usuario"
  on public.ocorrencias
  for delete
  to authenticated
  using (auth.uid() = user_id);
