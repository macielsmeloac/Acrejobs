import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search, Building2, Users, TrendingUp, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { VagaCard } from "@/components/VagaCard";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ACRE JOBS — Plataforma de emprego do Acre" },
      { name: "description", content: "Encontre vagas e candidatos no Acre. Cadastre seu currículo, candidate-se a vagas e acompanhe processos seletivos." },
    ],
  }),
  component: Home,
});

function Home() {
  const [busca, setBusca] = useState("");

  const { data: vagas } = useQuery({
    queryKey: ["vagas-destaque"],
    queryFn: async () => {
      const { data } = await supabase
        .from("vagas")
        .select("id, titulo, cidade, estado, modalidade, salario, publicada_em, empresa:empresas(nome_fantasia, razao_social, logo_url)")
        .eq("status", "publicada")
        .order("publicada_em", { ascending: false })
        .limit(6);
      return data ?? [];
    },
  });

  const { data: empresas } = useQuery({
    queryKey: ["empresas-destaque"],
    queryFn: async () => {
      const { data } = await supabase
        .from("empresas")
        .select("id, nome_fantasia, razao_social, logo_url, cidade, descricao")
        .limit(8);
      return data ?? [];
    },
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      {/* HERO */}
      <section className="relative bg-hero text-primary-foreground overflow-hidden">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, white 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
        <div className="container relative mx-auto px-4 py-24 md:py-32">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur-sm mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              Nova plataforma de empregos do Acre
            </div>
            <h1 className="font-display text-4xl md:text-6xl font-extrabold leading-tight">
              Sua próxima oportunidade<br />
              <span className="text-primary-light">começa aqui.</span>
            </h1>
            <p className="mt-5 text-lg text-white/80 max-w-xl">
              Vagas organizadas por empresa, processos seletivos transparentes e currículo digital. Chega de perder candidatura no WhatsApp.
            </p>

            <form
              className="mt-8 flex flex-col sm:flex-row gap-2 max-w-xl"
              onSubmit={(e) => { e.preventDefault(); window.location.href = `/vagas?q=${encodeURIComponent(busca)}`; }}
            >
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Cargo, palavra-chave..."
                  className="h-12 pl-10 bg-background text-foreground border-transparent"
                />
              </div>
              <Button type="submit" size="lg" className="h-12 bg-primary-light hover:bg-primary-light/90">
                Buscar vagas <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/70">
              {["Currículo digital", "Acompanhe seu processo", "Vagas em todo o Acre"].map((t) => (
                <span key={t} className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" />{t}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: Building2, n: empresas?.length ?? 0, l: "Empresas cadastradas" },
            { icon: TrendingUp, n: vagas?.length ?? 0, l: "Vagas ativas" },
            { icon: Users, n: "—", l: "Candidatos" },
            { icon: CheckCircle2, n: "100%", l: "Processos transparentes" },
          ].map((s) => (
            <div key={s.l} className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-lg bg-accent grid place-items-center text-primary-light">
                <s.icon className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display font-bold text-2xl">{s.n}</div>
                <div className="text-xs text-muted-foreground">{s.l}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* VAGAS DESTAQUE */}
      <section className="container mx-auto px-4 py-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display text-3xl font-bold">Vagas em destaque</h2>
            <p className="text-muted-foreground mt-1">Oportunidades publicadas recentemente</p>
          </div>
          <Button asChild variant="outline"><Link to="/vagas">Ver todas <ArrowRight className="h-4 w-4" /></Link></Button>
        </div>

        {vagas && vagas.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {vagas.map((v: any) => <VagaCard key={v.id} vaga={v} />)}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-muted/30 p-12 text-center">
            <Briefcase className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
            <p className="font-medium">Ainda não há vagas publicadas</p>
            <p className="text-sm text-muted-foreground mt-1">Seja uma das primeiras empresas a publicar.</p>
            <Button asChild className="mt-5"><Link to="/cadastro">Publicar vaga</Link></Button>
          </div>
        )}
      </section>

      {/* EMPRESAS */}
      <section className="bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4 py-20">
          <h2 className="font-display text-3xl font-bold mb-2">Empresas no Acre</h2>
          <p className="text-muted-foreground mb-8">Conheça quem está contratando.</p>

          {empresas && empresas.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {empresas.map((e: any) => (
                <Link key={e.id} to="/empresas/$id" params={{ id: e.id }} className="bg-card border border-border rounded-xl p-5 hover:shadow-card hover:border-primary-light/40 transition-all">
                  <div className="h-12 w-12 rounded-lg bg-secondary grid place-items-center mb-3 overflow-hidden">
                    {e.logo_url ? <img src={e.logo_url} alt="" className="h-full w-full object-cover" /> : <Building2 className="h-5 w-5 text-muted-foreground" />}
                  </div>
                  <div className="font-semibold truncate">{e.nome_fantasia || e.razao_social}</div>
                  <div className="text-xs text-muted-foreground mt-1">{e.cidade ?? "Acre"}</div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Nenhuma empresa cadastrada ainda.</p>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-20">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-border bg-card p-8 shadow-card">
            <Users className="h-8 w-8 text-primary-light mb-3" />
            <h3 className="font-display text-2xl font-bold">Sou candidato</h3>
            <p className="text-muted-foreground mt-2">Crie seu currículo digital, candidate-se a vagas e acompanhe cada etapa do processo.</p>
            <Button asChild className="mt-5"><Link to="/cadastro">Criar conta grátis</Link></Button>
          </div>
          <div className="rounded-2xl bg-hero text-primary-foreground p-8 shadow-elegant">
            <Building2 className="h-8 w-8 mb-3" />
            <h3 className="font-display text-2xl font-bold">Sou empresa</h3>
            <p className="text-white/80 mt-2">Publique vagas, receba currículos organizados e gerencie todo o processo seletivo em um só lugar.</p>
            <Button asChild className="mt-5 bg-white text-primary hover:bg-white/90"><Link to="/cadastro">Publicar vaga</Link></Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

// Briefcase fallback
import { Briefcase } from "lucide-react";
