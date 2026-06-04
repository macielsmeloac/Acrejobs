
DROP POLICY IF EXISTS "visualizacoes_public_insert" ON public.vagas_visualizacoes;
CREATE POLICY "visualizacoes_public_insert" ON public.vagas_visualizacoes FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.vagas v WHERE v.id = vaga_id AND v.status = 'publicada')
  );
