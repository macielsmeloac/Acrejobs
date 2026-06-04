
-- ROLES
create type public.app_role as enum ('admin', 'empresa', 'candidato');
create type public.plano_candidato as enum ('gratuito', 'plus', 'pro', 'premium');
create type public.plano_empresa as enum ('plus', 'pro', 'premium');
create type public.modalidade_vaga as enum ('presencial', 'remoto', 'hibrido');
create type public.status_vaga as enum ('rascunho', 'publicada', 'encerrada');
create type public.status_candidatura as enum ('recebido', 'em_analise', 'pre_selecionado', 'entrevista', 'contratado', 'nao_selecionado');
create type public.tipo_favorito as enum ('vaga', 'empresa');

-- PROFILES
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null,
  telefone text,
  cidade text,
  estado text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- USER ROLES
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

-- CANDIDATOS
create table public.candidatos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  cpf text,
  formacao text,
  experiencia text,
  habilidades text[],
  cursos text,
  curriculo_pdf_url text,
  plano public.plano_candidato not null default 'gratuito',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- EMPRESAS
create table public.empresas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  cnpj text,
  razao_social text not null,
  nome_fantasia text,
  descricao text,
  site text,
  cidade text,
  estado text,
  logo_url text,
  plano public.plano_empresa not null default 'plus',
  aprovada boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- VAGAS
create table public.vagas (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresas(id) on delete cascade,
  titulo text not null,
  descricao text not null,
  salario numeric,
  cidade text,
  estado text,
  modalidade public.modalidade_vaga not null default 'presencial',
  status public.status_vaga not null default 'publicada',
  publicada_em timestamptz not null default now(),
  data_expiracao timestamptz,
  destaque boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index vagas_status_idx on public.vagas(status);
create index vagas_empresa_idx on public.vagas(empresa_id);

-- CANDIDATURAS
create table public.candidaturas (
  id uuid primary key default gen_random_uuid(),
  vaga_id uuid not null references public.vagas(id) on delete cascade,
  candidato_id uuid not null references public.candidatos(id) on delete cascade,
  status public.status_candidatura not null default 'recebido',
  data_envio timestamptz not null default now(),
  observacoes text,
  unique (vaga_id, candidato_id)
);

-- FAVORITOS
create table public.favoritos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tipo public.tipo_favorito not null,
  referencia_id uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, tipo, referencia_id)
);

-- TRIGGER updated_at
create or replace function public.tg_set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create trigger tg_profiles_updated before update on public.profiles for each row execute function public.tg_set_updated_at();
create trigger tg_candidatos_updated before update on public.candidatos for each row execute function public.tg_set_updated_at();
create trigger tg_empresas_updated before update on public.empresas for each row execute function public.tg_set_updated_at();
create trigger tg_vagas_updated before update on public.vagas for each row execute function public.tg_set_updated_at();

-- AUTO-CREATE PROFILE + ROLE on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  _role public.app_role;
  _nome text;
begin
  _nome := coalesce(new.raw_user_meta_data->>'nome', split_part(new.email, '@', 1));
  _role := coalesce((new.raw_user_meta_data->>'role')::public.app_role, 'candidato');

  insert into public.profiles (id, nome) values (new.id, _nome);
  insert into public.user_roles (user_id, role) values (new.id, _role);

  if _role = 'candidato' then
    insert into public.candidatos (user_id) values (new.id);
  elsif _role = 'empresa' then
    insert into public.empresas (user_id, razao_social)
    values (new.id, coalesce(new.raw_user_meta_data->>'razao_social', _nome));
  end if;

  return new;
end $$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- GRANTS
grant select on public.profiles to anon, authenticated;
grant update on public.profiles to authenticated;
grant all on public.profiles to service_role;

grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;

grant select, insert, update on public.candidatos to authenticated;
grant select on public.candidatos to anon;
grant all on public.candidatos to service_role;

grant select on public.empresas to anon, authenticated;
grant insert, update on public.empresas to authenticated;
grant all on public.empresas to service_role;

grant select on public.vagas to anon, authenticated;
grant insert, update, delete on public.vagas to authenticated;
grant all on public.vagas to service_role;

grant select, insert, update, delete on public.candidaturas to authenticated;
grant all on public.candidaturas to service_role;

grant select, insert, delete on public.favoritos to authenticated;
grant all on public.favoritos to service_role;

-- RLS
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.candidatos enable row level security;
alter table public.empresas enable row level security;
alter table public.vagas enable row level security;
alter table public.candidaturas enable row level security;
alter table public.favoritos enable row level security;

-- profiles: público leitura, dono edita
create policy "profiles_public_read" on public.profiles for select using (true);
create policy "profiles_self_update" on public.profiles for update to authenticated using (auth.uid() = id);

-- user_roles: usuário vê seus papéis, admin vê tudo
create policy "user_roles_self_read" on public.user_roles for select to authenticated using (auth.uid() = user_id or public.has_role(auth.uid(),'admin'));

-- candidatos: público leitura básica (perfil destacado), dono edita
create policy "candidatos_public_read" on public.candidatos for select using (true);
create policy "candidatos_self_insert" on public.candidatos for insert to authenticated with check (auth.uid() = user_id);
create policy "candidatos_self_update" on public.candidatos for update to authenticated using (auth.uid() = user_id);

-- empresas: público leitura, dono edita
create policy "empresas_public_read" on public.empresas for select using (true);
create policy "empresas_self_insert" on public.empresas for insert to authenticated with check (auth.uid() = user_id);
create policy "empresas_self_update" on public.empresas for update to authenticated using (auth.uid() = user_id or public.has_role(auth.uid(),'admin'));

-- vagas: público vê publicadas; empresa gerencia as suas
create policy "vagas_public_read" on public.vagas for select using (status = 'publicada' or exists (select 1 from public.empresas e where e.id = vagas.empresa_id and e.user_id = auth.uid()) or public.has_role(auth.uid(),'admin'));
create policy "vagas_empresa_insert" on public.vagas for insert to authenticated with check (exists (select 1 from public.empresas e where e.id = empresa_id and e.user_id = auth.uid()));
create policy "vagas_empresa_update" on public.vagas for update to authenticated using (exists (select 1 from public.empresas e where e.id = empresa_id and e.user_id = auth.uid()) or public.has_role(auth.uid(),'admin'));
create policy "vagas_empresa_delete" on public.vagas for delete to authenticated using (exists (select 1 from public.empresas e where e.id = empresa_id and e.user_id = auth.uid()) or public.has_role(auth.uid(),'admin'));

-- candidaturas: candidato vê as suas; empresa vê as das suas vagas
create policy "candidaturas_read" on public.candidaturas for select to authenticated using (
  exists (select 1 from public.candidatos c where c.id = candidato_id and c.user_id = auth.uid())
  or exists (select 1 from public.vagas v join public.empresas e on e.id = v.empresa_id where v.id = vaga_id and e.user_id = auth.uid())
  or public.has_role(auth.uid(),'admin')
);
create policy "candidaturas_insert" on public.candidaturas for insert to authenticated with check (
  exists (select 1 from public.candidatos c where c.id = candidato_id and c.user_id = auth.uid())
);
create policy "candidaturas_update_empresa" on public.candidaturas for update to authenticated using (
  exists (select 1 from public.vagas v join public.empresas e on e.id = v.empresa_id where v.id = vaga_id and e.user_id = auth.uid())
);

-- favoritos: dono
create policy "favoritos_self" on public.favoritos for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
