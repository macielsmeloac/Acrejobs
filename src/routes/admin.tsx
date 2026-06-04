import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";
import { Shield, Building2, Briefcase, Users, CheckCircle2, XCircle, Flag } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — ACRE JOBS" }] }),
  component: AdminPage,
});

function AdminPage() {
  const { user, role, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  useEffect(() => {
    if (loading) return;
    if (!user) navigate({ to: "/login" });
    else if (role && role !== "admin") navigate({ to: "/" });
  }, [user, role, loading, navigate]);

  const { data: stats } = useQuery({
    enabled: role === "admin",
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [emp, vag, cand, ctd] = await Promise.all([
        supabase.from("empresas").select("*", { count: "exact", head: true }),
        supabase.from("vagas").select("*", { count: "exact", head: true }),
        supabase.from("candidatos").select("*", { count: "exact", head: true }),
        supabase.from("candidaturas").select("*", { count: "exact", head: true }),
      ]);
      return { empresas: emp.count ?? 0, vagas: vag.count ?? 0, candidatos: cand.count ?? 0, candidaturas: ctd.count ?? 0 };
    },
  });

  const { data: empresas } = useQuery({
    enabled: role === "admin",
    queryKey: ["admin-empresas"],
    queryFn: async () => (await supabase.from("empresas").select("*").order("created_at", { ascending: false })).data ?? [],
  });

  const { data: vagas } = useQuery({
    enabled: role === "admin",
    queryKey: ["admin-vagas"],
    queryFn: async () => (await supabase.from("vagas").select("*, empresa:empresas(nome_fantasia, razao_social)").order("created_at", { ascending: false }).limit(50)).data ?? [],
  });

  const { data: denuncias } = useQuery({
    enabled: role === "admin",
    queryKey: ["admin-denuncias"],
    queryFn: async () => (await supabase.from("denuncias_vagas").select("*, vaga:vagas(titulo)").order("created_at", { ascending: false })).data ?? [],
  });

  async function aprovar(id: string, aprovada: boolean) {
    const { error } = await supabase.from("empresas").update({ aprovada }).eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success(aprovada ? "Empresa aprovada" : "Empresa reprovada"); qc.invalidateQueries({ queryKey: ["admin-empresas"] }); }
  }

  async function encerrarVaga(id: string) {
    const { error } = await supabase.from("vagas").update({ status: "encerrada" as any }).eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Vaga encerrada"); qc.invalidateQueries({ queryKey: ["admin-vagas"] }); }
  }

  async function atualizarDenuncia(id: string, status: string) {
    const { error } = await supabase.from("denuncias_vagas").update({ status: status as any }).eq("id", id);
    if (error) toast.error(error.message);
    else qc.invalidateQueries({ queryKey: ["admin-denuncias"] });
  }


  if (loading || role !== "admin") {
    return <div className="min-h-screen"><Header /><div className="p-10 text-center">Verificando permissões...</div></div>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-subtle">
      <Header />
      <section className="container mx-auto px-4 py-10">
        <div className="flex items-center gap-3 mb-2">
          <Shield className="h-7 w-7 text-primary" />
          <h1 className="font-display text-3xl font-bold">Painel administrativo</h1>
        </div>
        <p className="text-muted-foreground">Métricas, aprovação de empresas e moderação de vagas</p>

        <div className="grid md:grid-cols-4 gap-4 mt-8">
          <StatCard icon={<Building2 />} label="Empresas" value={stats?.empresas ?? 0} />
          <StatCard icon={<Briefcase />} label="Vagas" value={stats?.vagas ?? 0} />
          <StatCard icon={<Users />} label="Candidatos" value={stats?.candidatos ?? 0} />
          <StatCard icon={<Briefcase />} label="Candidaturas" value={stats?.candidaturas ?? 0} />
        </div>

        <Tabs defaultValue="empresas" className="mt-8">
          <TabsList>
            <TabsTrigger value="empresas">Empresas</TabsTrigger>
            <TabsTrigger value="vagas">Vagas</TabsTrigger>
            <TabsTrigger value="denuncias">
              Denúncias{denuncias?.filter((d: any) => d.status === "aberta").length ? ` (${denuncias.filter((d: any) => d.status === "aberta").length})` : ""}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="empresas" className="mt-5 space-y-3">
            {(empresas ?? []).map((e: any) => (
              <Card key={e.id} className="p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-semibold">{e.nome_fantasia || e.razao_social}</div>
                  <div className="text-xs text-muted-foreground">{e.cnpj || "Sem CNPJ"} · {[e.cidade, e.estado].filter(Boolean).join(", ") || "—"}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={e.aprovada ? "default" : "secondary"}>{e.aprovada ? "Aprovada" : "Pendente"}</Badge>
                  {e.aprovada ? (
                    <Button size="sm" variant="outline" onClick={() => aprovar(e.id, false)}><XCircle className="h-4 w-4 mr-1" />Reprovar</Button>
                  ) : (
                    <Button size="sm" onClick={() => aprovar(e.id, true)}><CheckCircle2 className="h-4 w-4 mr-1" />Aprovar</Button>
                  )}
                  <Button asChild size="sm" variant="ghost"><Link to="/empresas/$id" params={{ id: e.id }}>Ver</Link></Button>
                </div>
              </Card>
            ))}
            {!empresas?.length && <Card className="p-8 text-center text-muted-foreground">Nenhuma empresa cadastrada.</Card>}
          </TabsContent>

          <TabsContent value="vagas" className="mt-5 space-y-3">
            {(vagas ?? []).map((v: any) => (
              <Card key={v.id} className="p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-semibold">{v.titulo}</div>
                  <div className="text-xs text-muted-foreground">{v.empresa?.nome_fantasia || v.empresa?.razao_social} · {v.modalidade}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={v.status === "publicada" ? "default" : "secondary"} className="capitalize">{v.status}</Badge>
                  <Button asChild size="sm" variant="ghost"><Link to="/vagas/$id" params={{ id: v.id }}>Ver</Link></Button>
                  {v.status === "publicada" && <Button size="sm" variant="outline" onClick={() => encerrarVaga(v.id)}>Encerrar</Button>}
                </div>
              </Card>
            ))}
            {!vagas?.length && <Card className="p-8 text-center text-muted-foreground">Nenhuma vaga ainda.</Card>}
          </TabsContent>

          <TabsContent value="denuncias" className="mt-5 space-y-3">
            {(denuncias ?? []).map((d: any) => (
              <Card key={d.id} className="p-5 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-semibold flex items-center gap-2"><Flag className="h-4 w-4 text-destructive" /> {d.motivo}</div>
                  <div className="text-xs text-muted-foreground">Vaga: {d.vaga?.titulo ?? "—"} · {new Date(d.created_at).toLocaleString("pt-BR")}</div>
                  {d.descricao && <div className="text-sm mt-2 max-w-2xl">{d.descricao}</div>}
                </div>
                <div className="flex items-center gap-2">
                  <Button asChild size="sm" variant="ghost"><Link to="/vagas/$id" params={{ id: d.vaga_id }}>Ver vaga</Link></Button>
                  <Select value={d.status} onValueChange={(s) => atualizarDenuncia(d.id, s)}>
                    <SelectTrigger className="w-[150px] h-8"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="aberta">Aberta</SelectItem>
                      <SelectItem value="em_analise">Em análise</SelectItem>
                      <SelectItem value="resolvida">Resolvida</SelectItem>
                      <SelectItem value="rejeitada">Rejeitada</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </Card>
            ))}
            {!denuncias?.length && <Card className="p-8 text-center text-muted-foreground">Nenhuma denúncia ainda.</Card>}
          </TabsContent>
        </Tabs>
      </section>
      <Footer />
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 grid place-items-center rounded-lg bg-accent text-primary">{icon}</div>
        <div>
          <div className="text-2xl font-bold">{value}</div>
          <div className="text-xs text-muted-foreground">{label}</div>
        </div>
      </div>
    </Card>
  );
}
