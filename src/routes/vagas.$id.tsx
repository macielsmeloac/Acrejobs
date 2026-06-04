import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { MapPin, Briefcase, DollarSign, Building2, Clock, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { DenunciarVagaButton } from "@/components/DenunciarVagaButton";

export const Route = createFileRoute("/vagas/$id")({
  component: VagaDetalhe,
});

function VagaDetalhe() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { user, role } = useAuth();

  const { data: vaga, isLoading } = useQuery({
    queryKey: ["vaga", id],
    queryFn: async () => {
      const { data } = await supabase
        .from("vagas")
        .select("*, empresa:empresas(*)")
        .eq("id", id)
        .maybeSingle();
      return data;
    },
  });

  const tracked = useRef(false);
  useEffect(() => {
    if (!id || tracked.current) return;
    tracked.current = true;
    supabase.from("vagas_visualizacoes").insert({ vaga_id: id, user_id: user?.id ?? null });
  }, [id, user?.id]);

  async function candidatar() {
    if (!user) { navigate({ to: "/login" }); return; }
    if (role !== "candidato") { toast.error("Apenas candidatos podem se candidatar"); return; }

    const { data: cand } = await supabase.from("candidatos").select("id").eq("user_id", user.id).maybeSingle();
    if (!cand) { toast.error("Complete seu perfil de candidato primeiro"); return; }

    const { error } = await supabase.from("candidaturas").insert({ vaga_id: id, candidato_id: cand.id });
    if (error) {
      if (error.code === "23505") toast.error("Você já se candidatou a esta vaga");
      else toast.error(error.message);
    } else {
      toast.success("Candidatura enviada!");
    }
  }

  if (isLoading) return <div className="min-h-screen"><Header /><div className="container mx-auto p-10">Carregando...</div></div>;
  if (!vaga) return <div className="min-h-screen"><Header /><div className="container mx-auto p-10">Vaga não encontrada</div></div>;

  const empresa: any = vaga.empresa;
  const local = [vaga.cidade, vaga.estado].filter(Boolean).join(", ") || "Não informado";
  const dias = Math.floor((Date.now() - new Date(vaga.publicada_em).getTime()) / 86400000);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <section className="bg-hero text-primary-foreground py-12">
        <div className="container mx-auto px-4">
          <Link to="/vagas" className="inline-flex items-center gap-1 text-sm text-white/70 hover:text-white mb-4">
            <ArrowLeft className="h-4 w-4" /> Voltar para vagas
          </Link>
          <div className="flex items-start gap-4">
            <div className="h-16 w-16 shrink-0 rounded-xl bg-white/10 grid place-items-center overflow-hidden">
              {empresa?.logo_url ? <img src={empresa.logo_url} alt="" className="h-full w-full object-cover" /> : <Building2 className="h-7 w-7" />}
            </div>
            <div>
              <h1 className="font-display text-3xl md:text-4xl font-bold">{vaga.titulo}</h1>
              <p className="mt-1 text-white/80">{empresa?.nome_fantasia || empresa?.razao_social}</p>
              <div className="mt-3 flex flex-wrap gap-3 text-sm text-white/80">
                <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" />{local}</span>
                <span className="inline-flex items-center gap-1"><Briefcase className="h-4 w-4" />{vaga.modalidade}</span>
                {vaga.salario && <span className="inline-flex items-center gap-1"><DollarSign className="h-4 w-4" />R$ {Number(vaga.salario).toLocaleString("pt-BR")}</span>}
                <span className="inline-flex items-center gap-1"><Clock className="h-4 w-4" />{dias === 0 ? "hoje" : `há ${dias} dias`}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-10 grid lg:grid-cols-[1fr_320px] gap-8">
        <div>
          <h2 className="font-display text-xl font-bold mb-3">Descrição da vaga</h2>
          <div className="prose prose-slate max-w-none whitespace-pre-wrap text-foreground/90">{vaga.descricao}</div>
          <div className="mt-6"><DenunciarVagaButton vagaId={id} /></div>
        </div>

        <aside>
          <Card className="p-6 sticky top-20">
            <Button onClick={candidatar} className="w-full" size="lg">Candidatar-se</Button>
            <p className="text-xs text-muted-foreground mt-3 text-center">Sua candidatura será enviada com o currículo do seu perfil.</p>
            <hr className="my-5 border-border" />
            <h3 className="font-semibold mb-2">Sobre a empresa</h3>
            <p className="text-sm text-muted-foreground">{empresa?.descricao || "—"}</p>
            <Button asChild variant="outline" className="w-full mt-4"><Link to="/empresas/$id" params={{ id: empresa.id }}>Ver empresa</Link></Button>
          </Card>
        </aside>
      </section>

      <Footer />
    </div>
  );
}
