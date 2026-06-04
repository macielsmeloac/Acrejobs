
-- Storage buckets
insert into storage.buckets (id, name, public) values
  ('curriculos', 'curriculos', false),
  ('logos', 'logos', true),
  ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- Avatars: publicly readable, user manages own under {user_id}/...
create policy "avatars_public_read" on storage.objects for select
  using (bucket_id = 'avatars');
create policy "avatars_user_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "avatars_user_update" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "avatars_user_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

-- Logos: publicly readable, empresa user manages own under {user_id}/...
create policy "logos_public_read" on storage.objects for select
  using (bucket_id = 'logos');
create policy "logos_user_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'logos' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "logos_user_update" on storage.objects for update to authenticated
  using (bucket_id = 'logos' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "logos_user_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'logos' and auth.uid()::text = (storage.foldername(name))[1]);

-- Currículos: privados. Candidato lê/escreve o próprio; empresa lê quando há candidatura.
create policy "curriculos_owner_all" on storage.objects for all to authenticated
  using (bucket_id = 'curriculos' and auth.uid()::text = (storage.foldername(name))[1])
  with check (bucket_id = 'curriculos' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "curriculos_empresa_read" on storage.objects for select to authenticated
  using (
    bucket_id = 'curriculos'
    and exists (
      select 1
      from public.candidaturas ca
      join public.candidatos c on c.id = ca.candidato_id
      join public.vagas v on v.id = ca.vaga_id
      join public.empresas e on e.id = v.empresa_id
      where c.user_id::text = (storage.foldername(name))[1]
        and e.user_id = auth.uid()
    )
  );

-- Notificações
create table public.notificacoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  titulo text not null,
  mensagem text not null,
  link text,
  lida boolean not null default false,
  created_at timestamptz not null default now()
);

grant select, insert, update, delete on public.notificacoes to authenticated;
grant all on public.notificacoes to service_role;

alter table public.notificacoes enable row level security;

create policy "notificacoes_self_read" on public.notificacoes for select to authenticated
  using (auth.uid() = user_id);
create policy "notificacoes_self_update" on public.notificacoes for update to authenticated
  using (auth.uid() = user_id);
create policy "notificacoes_self_delete" on public.notificacoes for delete to authenticated
  using (auth.uid() = user_id);
create policy "notificacoes_insert_self_or_admin" on public.notificacoes for insert to authenticated
  with check (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));

create index idx_notificacoes_user on public.notificacoes(user_id, created_at desc);

-- Trigger: notificar candidato quando status muda
create or replace function public.tg_notify_candidatura_status()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  _user_id uuid;
  _titulo_vaga text;
begin
  if new.status is distinct from old.status then
    select c.user_id into _user_id from public.candidatos c where c.id = new.candidato_id;
    select v.titulo into _titulo_vaga from public.vagas v where v.id = new.vaga_id;
    if _user_id is not null then
      insert into public.notificacoes (user_id, titulo, mensagem, link)
      values (
        _user_id,
        'Atualização de candidatura',
        'Sua candidatura para "' || coalesce(_titulo_vaga,'a vaga') || '" mudou para: ' || new.status,
        '/candidato'
      );
    end if;
  end if;
  return new;
end $$;

drop trigger if exists trg_notify_candidatura_status on public.candidaturas;
create trigger trg_notify_candidatura_status
after update on public.candidaturas
for each row execute function public.tg_notify_candidatura_status();

-- Trigger: notificar empresa quando recebe nova candidatura
create or replace function public.tg_notify_nova_candidatura()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  _empresa_user uuid;
  _titulo_vaga text;
begin
  select e.user_id, v.titulo into _empresa_user, _titulo_vaga
  from public.vagas v join public.empresas e on e.id = v.empresa_id
  where v.id = new.vaga_id;
  if _empresa_user is not null then
    insert into public.notificacoes (user_id, titulo, mensagem, link)
    values (
      _empresa_user,
      'Nova candidatura recebida',
      'Você recebeu uma nova candidatura para "' || coalesce(_titulo_vaga,'sua vaga') || '"',
      '/empresa'
    );
  end if;
  return new;
end $$;

drop trigger if exists trg_notify_nova_candidatura on public.candidaturas;
create trigger trg_notify_nova_candidatura
after insert on public.candidaturas
for each row execute function public.tg_notify_nova_candidatura();

-- Realtime
alter publication supabase_realtime add table public.notificacoes;

-- Admin: poder atualizar empresas/aprovação já coberto. Garantir delete vagas admin já coberto.
-- Permitir admin atualizar status de candidaturas (já tem por empresa). OK.

-- Ajustar policy de empresas para esconder não aprovadas do público
drop policy if exists empresas_public_read on public.empresas;
create policy empresas_public_read on public.empresas for select
  using (aprovada = true or auth.uid() = user_id or public.has_role(auth.uid(),'admin'));
