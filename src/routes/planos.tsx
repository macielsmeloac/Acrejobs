import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Check, Star } from "lucide-react";

export const Route = createFileRoute("/planos")({
  head: () => ({ meta: [{ title: "Planos — ACRE JOBS" }] }),
  component: Planos,
});

const planosCandidato = [
  { nome: "Gratuito", preco: "R$ 0", periodo: "/mês", recursos: ["1 candidatura por dia"], cta: "Começar grátis" },
  { nome: "Plus", preco: "R$ 19", periodo: "/mês", recursos: ["3 candidaturas por dia", "Favoritar vagas"], cta: "Assinar Plus" },
  { nome: "Pro", preco: "R$ 39", periodo: "/mês", destaque: true, recursos: ["6 candidaturas por dia", "Perfil destacado", "Favoritar vagas"], cta: "Assinar Pro" },
  { nome: "Premium", preco: "R$ 69", periodo: "/mês", recursos: ["10 candidaturas por dia", "Visualização antecipada de vagas", "Perfil destacado"], cta: "Assinar Premium" },
];

const planosEmpresa = [
  { nome: "Plus", preco: "R$ 89", periodo: "/mês", recursos: ["1 vaga por semana"], cta: "Começar" },
  { nome: "Pro", preco: "R$ 199", periodo: "/mês", destaque: true, recursos: ["3 vagas por semana", "Vagas visíveis antes para candidatos Pro"], cta: "Assinar Pro" },
  { nome: "Premium", preco: "R$ 399", periodo: "/mês", recursos: ["6 vagas por semana", "Chatbot de recrutamento", "Banco de currículos completo"], cta: "Assinar Premium" },
];

function Card({ p }: { p: any }) {
  return (
    <div className={`relative rounded-2xl border p-6 flex flex-col ${p.destaque ? "border-primary-light bg-card shadow-elegant" : "border-border bg-card"}`}>
      {p.destaque && (
        <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-primary-light text-white text-xs font-medium px-3 py-1">
          <Star className="h-3 w-3" /> Mais popular
        </span>
      )}
      <h3 className="font-display text-xl font-bold">{p.nome}</h3>
      <div className="mt-3 flex items-baseline gap-1">
        <span className="font-display text-4xl font-extrabold">{p.preco}</span>
        <span className="text-muted-foreground text-sm">{p.periodo}</span>
      </div>
      <ul className="mt-5 space-y-2 text-sm flex-1">
        {p.recursos.map((r: string) => (
          <li key={r} className="flex gap-2"><Check className="h-4 w-4 text-success shrink-0 mt-0.5" />{r}</li>
        ))}
      </ul>
      <Button asChild className="mt-6" variant={p.destaque ? "default" : "outline"}>
        <Link to="/cadastro">{p.cta}</Link>
      </Button>
    </div>
  );
}

function Planos() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <section className="bg-hero text-primary-foreground py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="font-display text-4xl font-bold">Planos para todos os perfis</h1>
          <p className="mt-3 text-white/80 max-w-xl mx-auto">Escolha o plano ideal para você ou sua empresa. Cancele quando quiser.</p>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16">
        <h2 className="font-display text-2xl font-bold mb-8">Para candidatos</h2>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {planosCandidato.map((p) => <Card key={p.nome} p={p} />)}
        </div>
      </section>

      <section className="container mx-auto px-4 pb-20">
        <h2 className="font-display text-2xl font-bold mb-8">Para empresas</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {planosEmpresa.map((p) => <Card key={p.nome} p={p} />)}
        </div>
      </section>

      <Footer />
    </div>
  );
}
