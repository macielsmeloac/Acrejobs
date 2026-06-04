import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { VagaCard } from "@/components/VagaCard";
import { EmpresaReviews } from "@/components/EmpresaReviews";
import { supabase } from "@/integrations/supabase/client";
import { Building2, MapPin, Globe, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/empresas/$id")({
  component: EmpresaDetalhe,
});

function EmpresaDetalhe() {
  const { id } = Route.useParams();
  const { data: empresa } = useQuery({
    queryKey: ["empresa", id],
    queryFn: async () => (await supabase.from("empresas").select("*").eq("id", id).maybeSingle()).data,
  });

  const { data: vagas } = useQuery({
    queryKey: ["empresa-vagas", id],
    queryFn: async () => (await supabase.from("vagas").select("id, titulo, cidade, estado, modalidade, salario, publicada_em").eq("empresa_id", id).eq("status", "publicada")).data ?? [],
  });

  if (!empresa) return <div className="min-h-screen"><Header /><div className="container p-10">Empresa não encontrada</div></div>;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <section className="bg-hero text-primary-foreground py-14">
        <div className="container mx-auto px-4">
          <Link to="/empresas" className="inline-flex items-center gap-1 text-sm text-white/70 hover:text-white mb-4">
            <ArrowLeft className="h-4 w-4" /> Voltar
          </Link>
          <div className="flex items-start gap-4">
            <div className="h-20 w-20 shrink-0 rounded-xl bg-white/10 grid place-items-center overflow-hidden">
              {empresa.logo_url ? <img src={empresa.logo_url} alt="" className="h-full w-full object-cover" /> : <Building2 className="h-8 w-8" />}
            </div>
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-bold">{empresa.nome_fantasia || empresa.razao_social}</h1>
              <div className="mt-2 flex flex-wrap gap-4 text-sm text-white/80">
                {empresa.cidade && <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" />{empresa.cidade}{empresa.estado && `, ${empresa.estado}`}</span>}
                {empresa.site && <a href={empresa.site} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-white"><Globe className="h-4 w-4" />{empresa.site}</a>}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="container mx-auto px-4 py-10">
        <h2 className="font-display text-xl font-bold mb-2">Sobre</h2>
        <p className="text-muted-foreground mb-10">{empresa.descricao || "Esta empresa ainda não adicionou uma descrição."}</p>

        <h2 className="font-display text-xl font-bold mb-4">Vagas abertas</h2>
        {!vagas?.length ? <p className="text-muted-foreground">Nenhuma vaga aberta no momento.</p> : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {vagas.map((v: any) => <VagaCard key={v.id} vaga={{ ...v, empresa: { nome_fantasia: empresa.nome_fantasia, razao_social: empresa.razao_social, logo_url: empresa.logo_url } }} />)}
          </div>
        )}

        <h2 className="font-display text-xl font-bold mt-12 mb-4">Avaliações</h2>
        <EmpresaReviews empresaId={id} />
      </section>
      <Footer />
    </div>
  );
}
