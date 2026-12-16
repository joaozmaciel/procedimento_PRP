-- =============================================================================
-- PROCEDIMENTO PRP — schema inicial (PostgreSQL / Supabase)
-- =============================================================================
-- Aplicar no SQL Editor do Supabase ou via `supabase db push`.
-- Esta migration cria:
--   1. perfis de usuários e papel de acesso (admin/profissional);
--   2. a tabela principal `procedimentos_prp` com índices e constraints;
--   3. auditoria de exportações;
--   4. funções auxiliares e RLS (Row Level Security).
--
-- Princípios:
--   - Autenticação é feita pelo Supabase Auth (auth.users).
--   - O frontend usa somente a chave anon; a autorização real está no banco.
--   - Profissionais só editam seus próprios registros; admins gerenciam todos.
--   - Exportações de dados sensíveis são auditadas.
-- =============================================================================

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

-- -----------------------------------------------------------------------------
-- Tipos
-- -----------------------------------------------------------------------------
create type public.papel_usuario as enum ('admin', 'profissional');
create type public.status_procedimento as enum ('ativo', 'cancelado');

-- -----------------------------------------------------------------------------
-- Perfis
-- -----------------------------------------------------------------------------
create table public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null default '',
  papel public.papel_usuario not null default 'profissional',
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint perfis_nome_tamanho check (char_length(nome) <= 160)
);

comment on table public.perfis is
  'Perfil de aplicação vinculado 1:1 ao usuário do Supabase Auth.';
comment on column public.perfis.papel is
  'admin: gerencia todos os registros. profissional: gerencia os próprios.';

alter table public.perfis enable row level security;

-- -----------------------------------------------------------------------------
-- Função: o usuário atual é administrador?
-- SECURITY DEFINER evita recursão de RLS ao consultar a própria tabela.
-- -----------------------------------------------------------------------------
create or replace function public.eh_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.perfis
    where id = auth.uid()
      and papel = 'admin'
  );
$$;

revoke all on function public.eh_admin() from public;
grant execute on function public.eh_admin() to authenticated;

-- -----------------------------------------------------------------------------
-- Cria o perfil automaticamente quando um usuário se cadastra.
-- O primeiro usuário do projeto vira admin (bootstrap); os demais, profissionais.
-- Em produção com vários usuários, promova admins manualmente (ver README).
-- -----------------------------------------------------------------------------
create or replace function public.criar_perfil_para_novo_usuario()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_primeiro boolean;
  v_papel public.papel_usuario;
  v_nome text;
begin
  select count(*) = 0 into v_primeiro from public.perfis;

  if v_primeiro then
    v_papel := 'admin';
  else
    v_papel := 'profissional';
  end if;

  v_nome := coalesce(
    nullif(btrim(new.raw_user_meta_data ->> 'nome'), ''),
    split_part(coalesce(new.email, ''), '@', 1)
  );

  insert into public.perfis (id, nome, papel)
  values (new.id, v_nome, v_papel)
  on conflict (id) do nothing;

  return new;
end;
$$;

create trigger ao_criar_usuario
after insert on auth.users
for each row execute function public.criar_perfil_para_novo_usuario();

revoke all on function public.criar_perfil_para_novo_usuario() from public;

-- Backfill para usuários que já existiam antes da migration.
insert into public.perfis (id, nome, papel)
select
  u.id,
  coalesce(
    nullif(btrim(u.raw_user_meta_data ->> 'nome'), ''),
    split_part(coalesce(u.email, ''), '@', 1)
  ),
  'profissional'
from auth.users u
on conflict (id) do nothing;

-- Bootstrap: se ainda não existe admin, promove o perfil mais antigo.
update public.perfis
set papel = 'admin'
where id = (
  select id from public.perfis order by criado_em asc limit 1
)
and not exists (select 1 from public.perfis where papel = 'admin');

-- -----------------------------------------------------------------------------
-- Timestamp de atualização do perfil + proteção do campo `papel`.
-- Um profissional não pode se autopromover enviando papel=admin no update.
-- -----------------------------------------------------------------------------
create or replace function public.definir_atualizacao_perfil()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;

create trigger antes_de_atualizar_perfil
before update on public.perfis
for each row execute function public.definir_atualizacao_perfil();

create or replace function public.proteger_papel_perfil()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- auth.uid() nulo indica operação administrativa feita no SQL Editor ou
  -- com service_role (contexto confiável). Usuários autenticados comuns não
  -- podem alterar o próprio papel.
  if new.papel is distinct from old.papel
     and auth.uid() is not null
     and not public.eh_admin() then
    raise exception 'Somente administradores podem alterar o papel de um usuário.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger antes_de_alterar_papel
before update on public.perfis
for each row execute function public.proteger_papel_perfil();

revoke all on function public.definir_atualizacao_perfil() from public;
revoke all on function public.proteger_papel_perfil() from public;

-- -----------------------------------------------------------------------------
-- Procedimentos PRP — entidade principal
-- -----------------------------------------------------------------------------
create table public.procedimentos_prp (
  id uuid primary key default gen_random_uuid(),
  data date not null,
  horario time not null,
  nome_paciente text not null,
  local_atendimento text not null,
  medico text not null,
  assistente text not null,
  anotacoes text,
  status public.status_procedimento not null default 'ativo',
  cancelado_em timestamptz,
  criado_por uuid default auth.uid() references auth.users (id) on delete set null,
  atualizado_por uuid default auth.uid() references auth.users (id) on delete set null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),

  constraint procedimentos_paciente_tamanho
    check (char_length(btrim(nome_paciente)) between 2 and 160),
  constraint procedimentos_local_tamanho
    check (char_length(btrim(local_atendimento)) between 1 and 120),
  constraint procedimentos_medico_tamanho
    check (char_length(btrim(medico)) between 1 and 120),
  constraint procedimentos_assistente_tamanho
    check (char_length(btrim(assistente)) between 1 and 120),
  constraint procedimentos_anotacoes_tamanho
    check (anotacoes is null or char_length(anotacoes) <= 2000),

  -- Garante consistência entre status e data de cancelamento.
  constraint procedimentos_cancelamento_coerente
    check ((status = 'cancelado') = (cancelado_em is not null))
);

comment on table public.procedimentos_prp is
  'Registros de procedimentos de Plasma Rico em Plaquetas.';
comment on column public.procedimentos_prp.status is
  'Exclusão lógica: cancelado preserva o histórico para auditoria.';

alter table public.procedimentos_prp enable row level security;

-- Busca por data e filtros combinados.
create index procedimentos_data_idx
  on public.procedimentos_prp (data desc, horario desc);
create index procedimentos_status_data_idx
  on public.procedimentos_prp (status, data desc);
create index procedimentos_local_idx
  on public.procedimentos_prp (local_atendimento);
create index procedimentos_medico_idx
  on public.procedimentos_prp (medico);
create index procedimentos_assistente_idx
  on public.procedimentos_prp (assistente);

-- Busca por nome do paciente com ILIKE '%texto%' e acentuação.
create index procedimentos_paciente_trgm_idx
  on public.procedimentos_prp using gin (nome_paciente gin_trgm_ops);

-- Atualiza timestamp e autor da última alteração.
create or replace function public.definir_atualizacao_procedimento()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.atualizado_em := now();
  new.atualizado_por := auth.uid();
  return new;
end;
$$;

create trigger antes_de_atualizar_procedimento
before update on public.procedimentos_prp
for each row execute function public.definir_atualizacao_procedimento();

revoke all on function public.definir_atualizacao_procedimento() from public;

-- -----------------------------------------------------------------------------
-- Auditoria de exportações (dados sensíveis)
-- Guarda snapshot do e-mail para preservar rastreabilidade após exclusão do
-- usuário. A aplicação registra a exportação ANTES de entregar o arquivo.
-- -----------------------------------------------------------------------------
create table public.exportacoes_auditoria (
  id bigint generated always as identity primary key,
  usuario_id uuid default auth.uid() references auth.users (id) on delete set null,
  usuario_email text not null default coalesce(auth.jwt() ->> 'email', ''),
  formato text not null,
  total_registros integer not null,
  filtros jsonb not null default '{}'::jsonb,
  finalidade text not null,
  criado_em timestamptz not null default now(),

  constraint exportacoes_formato_valido check (formato in ('csv', 'xlsx', 'pdf')),
  constraint exportacoes_total_valido check (total_registros >= 0),
  constraint exportacoes_finalidade_tamanho
    check (char_length(btrim(finalidade)) between 3 and 200)
);

comment on table public.exportacoes_auditoria is
  'Trilha de auditoria de exportações de dados de pacientes.';

alter table public.exportacoes_auditoria enable row level security;

create index exportacoes_auditoria_usuario_idx
  on public.exportacoes_auditoria (usuario_id, criado_em desc);
create index exportacoes_auditoria_data_idx
  on public.exportacoes_auditoria (criado_em desc);

-- -----------------------------------------------------------------------------
-- RPC: opções distintas para os selects de filtro.
-- SECURITY INVOKER garante que a RLS do procedimentos_prp seja aplicada.
-- -----------------------------------------------------------------------------
create or replace function public.opcoes_filtros()
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  with base as (
    select local_atendimento, medico, assistente
    from public.procedimentos_prp
    where status = 'ativo'
  )
  select jsonb_build_object(
    'locais', coalesce(
      (select jsonb_agg(valor order by valor)
       from (select distinct local_atendimento as valor from base) t),
      '[]'::jsonb
    ),
    'medicos', coalesce(
      (select jsonb_agg(valor order by valor)
       from (select distinct medico as valor from base) t),
      '[]'::jsonb
    ),
    'assistentes', coalesce(
      (select jsonb_agg(valor order by valor)
       from (select distinct assistente as valor from base) t),
      '[]'::jsonb
    )
  );
$$;

revoke all on function public.opcoes_filtros() from public;
grant execute on function public.opcoes_filtros() to authenticated;

-- -----------------------------------------------------------------------------
-- Políticas RLS — perfis
-- -----------------------------------------------------------------------------
create policy "perfis: leitura própria ou admin"
  on public.perfis
  for select
  to authenticated
  using (id = auth.uid() or public.eh_admin());

create policy "perfis: atualização própria ou admin"
  on public.perfis
  for update
  to authenticated
  using (id = auth.uid() or public.eh_admin())
  with check (id = auth.uid() or public.eh_admin());

-- -----------------------------------------------------------------------------
-- Políticas RLS — procedimentos
-- -----------------------------------------------------------------------------
create policy "procedimentos: leitura autenticada"
  on public.procedimentos_prp
  for select
  to authenticated
  using (true);

create policy "procedimentos: criação autenticada"
  on public.procedimentos_prp
  for insert
  to authenticated
  with check (criado_por = auth.uid());

create policy "procedimentos: edição pelo criador ou admin"
  on public.procedimentos_prp
  for update
  to authenticated
  using (criado_por = auth.uid() or public.eh_admin())
  with check (criado_por = auth.uid() or public.eh_admin());

-- Exclusão física restrita a admin. A interface usa cancelamento lógico.
create policy "procedimentos: exclusão por admin"
  on public.procedimentos_prp
  for delete
  to authenticated
  using (public.eh_admin());

-- -----------------------------------------------------------------------------
-- Políticas RLS — auditoria de exportações
-- -----------------------------------------------------------------------------
create policy "auditoria: leitura própria ou admin"
  on public.exportacoes_auditoria
  for select
  to authenticated
  using (usuario_id = auth.uid() or public.eh_admin());

create policy "auditoria: inserção do próprio usuário"
  on public.exportacoes_auditoria
  for insert
  to authenticated
  with check (
    usuario_id = auth.uid()
    and usuario_email = coalesce(auth.jwt() ->> 'email', '')
  );

-- -----------------------------------------------------------------------------
-- Privilégios explícitos (menor privilégio)
-- Não basta RLS: o role também precisa de GRANT para acessar a tabela.
-- -----------------------------------------------------------------------------
revoke all on public.perfis from anon, authenticated;
revoke all on public.procedimentos_prp from anon, authenticated;
revoke all on public.exportacoes_auditoria from anon, authenticated;

grant select, update on public.perfis to authenticated;
grant select, insert, update, delete on public.procedimentos_prp to authenticated;
grant select, insert on public.exportacoes_auditoria to authenticated;

grant usage, select on sequence public.exportacoes_auditoria_id_seq to authenticated;

-- =============================================================================
-- Fim da migration.
-- Verificação sugerida no SQL Editor:
--   select schemaname, tablename, rowsecurity from pg_tables
--   where schemaname = 'public';
--   select * from pg_policies where schemaname = 'public';
-- =============================================================================
