
-- 1) Avaliações de empresas
CREATE TABLE public.avaliacoes_empresas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  nota smallint NOT NULL CHECK (nota BETWEEN 1 AND 5),
  comentario text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (empresa_id, user_id)
);
CREATE INDEX ON public.avaliacoes_empresas(empresa_id);

GRANT SELECT ON public.avaliacoes_empresas TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.avaliacoes_empresas TO authenticated;
GRANT ALL ON public.avaliacoes_empresas TO service_role;

ALTER TABLE public.avaliacoes_empresas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "avaliacoes_public_read" ON public.avaliacoes_empresas FOR SELECT USING (true);
CREATE POLICY "avaliacoes_self_insert" ON public.avaliacoes_empresas FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "avaliacoes_self_update" ON public.avaliacoes_empresas FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "avaliacoes_self_delete" ON public.avaliacoes_empresas FOR DELETE TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER set_updated_at_avaliacoes BEFORE UPDATE ON public.avaliacoes_empresas
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- 2) Denúncias de vagas
CREATE TYPE public.status_denuncia AS ENUM ('aberta', 'em_analise', 'resolvida', 'rejeitada');

CREATE TABLE public.denuncias_vagas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vaga_id uuid NOT NULL REFERENCES public.vagas(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  motivo text NOT NULL,
  descricao text,
  status public.status_denuncia NOT NULL DEFAULT 'aberta',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON public.denuncias_vagas(vaga_id);
CREATE INDEX ON public.denuncias_vagas(status);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.denuncias_vagas TO authenticated;
GRANT ALL ON public.denuncias_vagas TO service_role;

ALTER TABLE public.denuncias_vagas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "denuncias_read" ON public.denuncias_vagas FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "denuncias_insert" ON public.denuncias_vagas FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "denuncias_update_admin" ON public.denuncias_vagas FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER set_updated_at_denuncias BEFORE UPDATE ON public.denuncias_vagas
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- 3) Visualizações de vaga (estatísticas)
CREATE TABLE public.vagas_visualizacoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vaga_id uuid NOT NULL REFERENCES public.vagas(id) ON DELETE CASCADE,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON public.vagas_visualizacoes(vaga_id);
CREATE INDEX ON public.vagas_visualizacoes(created_at);

GRANT INSERT ON public.vagas_visualizacoes TO anon, authenticated;
GRANT SELECT ON public.vagas_visualizacoes TO authenticated;
GRANT ALL ON public.vagas_visualizacoes TO service_role;

ALTER TABLE public.vagas_visualizacoes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "visualizacoes_public_insert" ON public.vagas_visualizacoes FOR INSERT
  WITH CHECK (true);
CREATE POLICY "visualizacoes_empresa_read" ON public.vagas_visualizacoes FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.vagas v
      JOIN public.empresas e ON e.id = v.empresa_id
      WHERE v.id = vagas_visualizacoes.vaga_id AND e.user_id = auth.uid()
    ) OR public.has_role(auth.uid(), 'admin')
  );
