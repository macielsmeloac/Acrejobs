
CREATE TABLE public.mensagens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL,
  receiver_id uuid NOT NULL,
  candidatura_id uuid REFERENCES public.candidaturas(id) ON DELETE SET NULL,
  conteudo text NOT NULL CHECK (length(conteudo) BETWEEN 1 AND 2000),
  lida boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON public.mensagens(sender_id);
CREATE INDEX ON public.mensagens(receiver_id);
CREATE INDEX ON public.mensagens(candidatura_id);
CREATE INDEX ON public.mensagens(created_at);

GRANT SELECT, INSERT, UPDATE ON public.mensagens TO authenticated;
GRANT ALL ON public.mensagens TO service_role;

ALTER TABLE public.mensagens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "mensagens_read" ON public.mensagens FOR SELECT TO authenticated
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "mensagens_insert" ON public.mensagens FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = sender_id AND sender_id <> receiver_id);

CREATE POLICY "mensagens_mark_read" ON public.mensagens FOR UPDATE TO authenticated
  USING (auth.uid() = receiver_id);

ALTER PUBLICATION supabase_realtime ADD TABLE public.mensagens;
ALTER TABLE public.mensagens REPLICA IDENTITY FULL;

CREATE OR REPLACE FUNCTION public.tg_notify_nova_mensagem()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
declare
  _nome text;
begin
  select coalesce(p.nome, 'Alguém') into _nome from public.profiles p where p.id = new.sender_id;
  insert into public.notificacoes (user_id, titulo, mensagem, link)
  values (new.receiver_id, 'Nova mensagem', coalesce(_nome,'Alguém') || ' enviou uma mensagem para você', '/mensagens');
  return new;
end $$;

CREATE TRIGGER trg_notify_nova_mensagem AFTER INSERT ON public.mensagens
  FOR EACH ROW EXECUTE FUNCTION public.tg_notify_nova_mensagem();
