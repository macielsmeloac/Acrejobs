import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { VagaCard } from "@/components/VagaCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { Search, Briefcase, SlidersHorizontal } from "lucide-react";

export const Route = createFileRoute("/vagas")({
  head: () => ({
    meta: [
      { title: "Vagas — ACRE JOBS" },
      { name: "description", content: "Explore todas as vagas abertas no Acre." },
    ],
  }),
  component: Vagas,
});

function Vagas() {
  const [q, setQ] = useState("");
  const [estado, setEstado] = useState<string>("all");
  const [cidade, setCidade] = useState("");
  const [modalidade, setModalidade] = useState<string>("all");
  const [salarioMin, setSalarioMin] = useState("");
  const [ordem, setOrdem] = useState<"recente" | "salario_desc">("recente");
  const [showFilters, setShowFilters] = useState(false);

  const { data: vagas, isLoading } = useQuery({
    queryKey: ["vagas-list"],
    queryFn: async () => {
      const { data } = await supabase
        .from("vagas")
        .select("id, titulo, descricao, cidade, estado, modalidade, salario, publicada_em, empresa:empresas(nome_fantasia, razao_social, logo_url)")
        .eq("status", "publicada")
        .order("publicada_em", { ascending: false });
      return data ?? [];
    },
  });

  const filtered = useMemo(() => {
    let arr = (vagas ?? []).filter((v: any) => {
      if (q) {
        const hay = `${v.titulo} ${v.descricao}`.toLowerCase();
        if (!hay.includes(q.toLowerCase())) return false;
      }
      if (estado !== "all" && v.estado !== estado) return false;
      if (cidade && !(v.cidade ?? "").toLowerCase().includes(cidade.toLowerCase())) return false;
      if (modalidade !== "all" && v.modalidade !== modalidade) return false;
      if (salarioMin && (!v.salario || Number(v.salario) < Number(salarioMin))) return false;
      return true;
    });
    if (ordem === "salario_desc") arr = [...arr].sort((a: any, b: any) => (Number(b.salario) || 0) - (Number(a.salario) || 0));
    return arr;
  }, [vagas, q, estado, cidade, modalidade, salarioMin, ordem]);

  function limpar() {
    setQ(""); setEstado("all"); setCidade(""); setModalidade("all"); setSalarioMin(""); setOrdem("recente");
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <section className="bg-hero text-primary-foreground py-14">
        <div className="container mx-auto px-4">
          <h1 className="font-display text-3xl md:text-4xl font-bold">Encontre sua próxima vaga</h1>
          <p className="mt-2 text-white/80">{vagas?.length ?? 0} vagas publicadas · {filtered.length} resultados</p>
        </div>
      </section>

      <section className="container mx-auto px-4 py-10">
        <div className="grid md:grid-cols-[1fr_auto_auto] gap-3 mb-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cargo, palavra-chave..." className="h-11 pl-10" />
          </div>
          <Select value={ordem} onValueChange={(v) => setOrdem(v as any)}>
            <SelectTrigger className="h-11 w-[160px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="recente">Mais recentes</SelectItem>
              <SelectItem value="salario_desc">Maior salário</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="h-11" onClick={() => setShowFilters((s) => !s)}>
            <SlidersHorizontal className="h-4 w-4 mr-2" /> Filtros
          </Button>
        </div>

        {showFilters && (
          <div className="grid md:grid-cols-4 gap-3 mb-8 p-4 rounded-xl border border-border bg-muted/30">
            <Select value={estado} onValueChange={setEstado}>
              <SelectTrigger className="h-10"><SelectValue placeholder="Estado" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos estados</SelectItem>
                <SelectItem value="AC">Acre</SelectItem>
                <SelectItem value="AM">Amazonas</SelectItem>
                <SelectItem value="RO">Rondônia</SelectItem>
              </SelectContent>
            </Select>
            <Input placeholder="Cidade" value={cidade} onChange={(e) => setCidade(e.target.value)} className="h-10" />
            <Select value={modalidade} onValueChange={setModalidade}>
              <SelectTrigger className="h-10"><SelectValue placeholder="Modalidade" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas modalidades</SelectItem>
                <SelectItem value="presencial">Presencial</SelectItem>
                <SelectItem value="remoto">Remoto</SelectItem>
                <SelectItem value="hibrido">Híbrido</SelectItem>
              </SelectContent>
            </Select>
            <Input placeholder="Salário mínimo (R$)" type="number" value={salarioMin} onChange={(e) => setSalarioMin(e.target.value)} className="h-10" />
            <Button variant="ghost" onClick={limpar} className="md:col-span-4 justify-self-end">Limpar filtros</Button>
          </div>
        )}

        {isLoading ? (
          <p className="text-muted-foreground">Carregando...</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-muted/30 p-12 text-center">
            <Briefcase className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
            <p className="font-medium">Nenhuma vaga encontrada</p>
            <p className="text-sm text-muted-foreground mt-1">Tente ajustar os filtros.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((v: any) => <VagaCard key={v.id} vaga={v} />)}
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}
