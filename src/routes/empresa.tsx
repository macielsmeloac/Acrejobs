import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";
import { Plus, Briefcase, FileText, Users, Building2, ExternalLink, Eye } from "lucide-react";
import { FileUploader } from "@/components/FileUploader";

export const Route = createFileRoute("/empresa")({
  head: () => ({ meta: [{ title: "Área da Empresa — ACRE JOBS" }] }),
  component: AreaEmpresa,
});

const STATUS_LABEL: Record<string, string> = {
  recebido: "Recebido", em_analise: "Em análise", pre_selecionado: "Pré-selecionado",
  entrevista: "Entrevista", contratado: "Contratado", nao_selecionado: "Não selecionado",
};

function AreaEmpresa() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  useEffect(() => { if (!loading && !user) navigate({ to: "/login" }); }, [loading, user, navigate]);

  const { data: empresa } = useQuery({
    enabled: !!user,
    queryKey: ["minha-empresa", user?.id],
    queryFn: async () => (await supabase.from("empresas").select("*").eq("user_id", user!.id).maybeSingle()).data,
  });

  const { data: vagas } = useQuery({
    enabled: !!empresa?.id,
    queryKey: ["empresa-vagas-admin", empresa?.id],
    queryFn: async () => (await supabase.from("vagas").select("*").eq("empresa_id", empresa!.id).order("created_at", { ascending: false })).data ?? [],
  });

  const { data: candidaturas } = useQuery({
    enabled: !!empresa?.id && !!vagas,
    queryKey: ["empresa-candidaturas", empresa?.id, vagas?.length],
    queryFn: async () => {
      const ids = (vagas ?? []).map((v: any) => v.id);
      if (!ids.length) return [];
      const { data } = await supabase
        .from("candidaturas")
        .select("*, vaga:vagas(titulo), candidato:candidatos(*)")
        .in("vaga_id", ids)
        .order("data_envio", { ascending: false });
      if (!data) return [];
      const userIds = Array.from(new Set(data.map((c: any) => c.candidato?.user_id).filter(Boolean)));
      const { data: profs } = await supabase.from("profiles").select("id, nome, telefone").in("id", userIds);
      const map = new Map((profs ?? []).map((p: any) => [p.id, p]));
      return data.map((c: any) => ({ ...c, candidato: { ...c.candidato, profile: map.get(c.candidato?.user_id) } }));
    },
  });

  const { data: stats } = useQuery({
    enabled: !!vagas?.length,
    queryKey: ["empresa-stats", empresa?.id, vagas?.length],
    queryFn: async () => {
      const ids = (vagas ?? []).map((v: any) => v.id);
      if (!ids.length) return { total: 0, last30: 0, porVaga: [] as any[] };
      const { data } = await supabase
        .from("vagas_visualizacoes")
        .select("vaga_id, created_at")
        .in("vaga_id", ids);
      const cutoff = Date.now() - 30 * 86400000;
      const porVagaMap = new Map<string, number>();
      let last30 = 0;
      (data ?? []).forEach((v: any) => {
        porVagaMap.set(v.vaga_id, (porVagaMap.get(v.vaga_id) ?? 0) + 1);
        if (new Date(v.created_at).getTime() >= cutoff) last30++;
      });
      const porVaga = (vagas ?? []).map((v: any) => ({
        id: v.id, titulo: v.titulo, views: porVagaMap.get(v.id) ?? 0,
        candidaturas: (candidaturas ?? []).filter((c: any) => c.vaga_id === v.id).length,
      })).sort((a, b) => b.views - a.views);
      return { total: data?.length ?? 0, last30, porVaga };
    },
  });

  const [emp, setEmp] = useState({ razao_social: "", nome_fantasia: "", cnpj: "", descricao: "", site: "", cidade: "", estado: "" });
  useEffect(() => {
    if (empresa) setEmp({
      razao_social: empresa.razao_social ?? "",
      nome_fantasia: empresa.nome_fantasia ?? "",
      cnpj: empresa.cnpj ?? "",
      descricao: empresa.descricao ?? "",
      site: empresa.site ?? "",
      cidade: empresa.cidade ?? "",
      estado: empresa.estado ?? "",
    });
  }, [empresa]);

  async function salvarEmpresa() {
    const { error } = await supabase.from("empresas").update(emp).eq("user_id", user!.id);
    if (error) toast.error(error.message);
    else { toast.success("Empresa atualizada"); qc.invalidateQueries({ queryKey: ["minha-empresa"] }); }
  }

  const [nova, setNova] = useState({ titulo: "", descricao: "", cidade: "", estado: "AC", modalidade: "presencial", salario: "" });
  const [open, setOpen] = useState(false);

  async function criarVaga() {
    if (!empresa?.id) return;
    const { error } = await supabase.from("vagas").insert({
      empresa_id: empresa.id,
      titulo: nova.titulo,
      descricao: nova.descricao,
      cidade: nova.cidade || null,
      estado: nova.estado || null,
      modalidade: nova.modalidade as any,
      salario: nova.salario ? Number(nova.salario) : null,
    });
    if (error) toast.error(error.message);
    else {
      toast.success("Vaga publicada");
      setOpen(false);
      setNova({ titulo: "", descricao: "", cidade: "", estado: "AC", modalidade: "presencial", salario: "" });
      qc.invalidateQueries({ queryKey: ["empresa-vagas-admin"] });
    }
  }

  async function atualizarStatusVaga(id: string, status: string) {
    await supabase.from("vagas").update({ status: status as any }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["empresa-vagas-admin"] });
  }

  async function atualizarCandidatura(id: string, status: string) {
    const { error } = await supabase.from("candidaturas").update({ status: status as any }).eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Status atualizado"); qc.invalidateQueries({ queryKey: ["empresa-candidaturas"] }); }
  }

  async function uploadLogo(url: string) {
    await supabase.from("empresas").update({ logo_url: url }).eq("user_id", user!.id);
    qc.invalidateQueries({ queryKey: ["minha-empresa"] });
  }

  if (loading || !user) return <div className="min-h-screen"><Header /><div className="p-10">Carregando...</div></div>;

  return (
    <div className="min-h-screen flex flex-col bg-subtle">
      <Header />
      <section className="container mx-auto px-4 py-10">
        <h1 className="font-display text-3xl font-bold">{empresa?.nome_fantasia || empresa?.razao_social || "Minha empresa"}</h1>
        <p className="text-muted-foreground">Gerencie suas vagas e processos seletivos</p>

        <div className="grid md:grid-cols-3 gap-4 mt-8">
          <Card className="p-5"><div className="flex items-center gap-3"><Briefcase className="h-5 w-5 text-primary-light" /><div><div className="text-2xl font-bold">{(vagas ?? []).filter((v: any) => v.status === "publicada").length}</div><div className="text-xs text-muted-foreground">Vagas ativas</div></div></div></Card>
          <Card className="p-5"><div className="flex items-center gap-3"><FileText className="h-5 w-5 text-primary-light" /><div><div className="text-2xl font-bold">{candidaturas?.length ?? 0}</div><div className="text-xs text-muted-foreground">Currículos recebidos</div></div></div></Card>
          <Card className="p-5"><div className="flex items-center gap-3"><Users className="h-5 w-5 text-primary-light" /><div><div className="text-2xl font-bold">{(candidaturas ?? []).filter((c: any) => c.status === "entrevista").length}</div><div className="text-xs text-muted-foreground">Entrevistas</div></div></div></Card>
        </div>

        <Tabs defaultValue="vagas" className="mt-8">
          <TabsList>
            <TabsTrigger value="vagas">Vagas</TabsTrigger>
            <TabsTrigger value="curriculos">Currículos recebidos</TabsTrigger>
            <TabsTrigger value="stats">Estatísticas</TabsTrigger>
            <TabsTrigger value="perfil">Perfil da empresa</TabsTrigger>
          </TabsList>

          <TabsContent value="stats" className="mt-5 space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="p-5"><div className="flex items-center gap-3"><Eye className="h-5 w-5 text-primary-light" /><div><div className="text-2xl font-bold">{stats?.total ?? 0}</div><div className="text-xs text-muted-foreground">Visualizações totais</div></div></div></Card>
              <Card className="p-5"><div className="flex items-center gap-3"><Eye className="h-5 w-5 text-primary-light" /><div><div className="text-2xl font-bold">{stats?.last30 ?? 0}</div><div className="text-xs text-muted-foreground">Últimos 30 dias</div></div></div></Card>
              <Card className="p-5"><div className="flex items-center gap-3"><Users className="h-5 w-5 text-primary-light" /><div><div className="text-2xl font-bold">{stats?.total ? Math.round(((candidaturas?.length ?? 0) / stats.total) * 100) : 0}%</div><div className="text-xs text-muted-foreground">Taxa de conversão</div></div></div></Card>
            </div>
            <Card className="p-5">
              <h3 className="font-semibold mb-4">Desempenho por vaga</h3>
              {!stats?.porVaga.length ? (
                <p className="text-sm text-muted-foreground">Sem dados ainda.</p>
              ) : (
                <div className="space-y-3">
                  {stats.porVaga.map((v: any) => {
                    const max = Math.max(1, ...stats.porVaga.map((x: any) => x.views));
                    return (
                      <div key={v.id}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="truncate pr-2">{v.titulo}</span>
                          <span className="text-muted-foreground shrink-0">{v.views} views · {v.candidaturas} cand.</span>
                        </div>
                        <div className="h-2 rounded-full bg-secondary overflow-hidden">
                          <div className="h-full bg-primary-light" style={{ width: `${(v.views / max) * 100}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </TabsContent>


          <TabsContent value="vagas" className="mt-5">
            <div className="flex justify-end mb-4">
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-1" /> Nova vaga</Button></DialogTrigger>
                <DialogContent className="max-w-xl">
                  <DialogHeader><DialogTitle>Publicar nova vaga</DialogTitle></DialogHeader>
                  <div className="space-y-4">
                    <div><Label>Título</Label><Input value={nova.titulo} onChange={(e) => setNova({ ...nova, titulo: e.target.value })} /></div>
                    <div><Label>Descrição</Label><Textarea rows={5} value={nova.descricao} onChange={(e) => setNova({ ...nova, descricao: e.target.value })} /></div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label>Cidade</Label><Input value={nova.cidade} onChange={(e) => setNova({ ...nova, cidade: e.target.value })} /></div>
                      <div><Label>Estado</Label><Input value={nova.estado} onChange={(e) => setNova({ ...nova, estado: e.target.value })} /></div>
                      <div>
                        <Label>Modalidade</Label>
                        <Select value={nova.modalidade} onValueChange={(v) => setNova({ ...nova, modalidade: v })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="presencial">Presencial</SelectItem>
                            <SelectItem value="remoto">Remoto</SelectItem>
                            <SelectItem value="hibrido">Híbrido</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div><Label>Salário (R$)</Label><Input type="number" value={nova.salario} onChange={(e) => setNova({ ...nova, salario: e.target.value })} /></div>
                    </div>
                    <Button onClick={criarVaga} className="w-full">Publicar vaga</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {!vagas?.length ? (
              <Card className="p-12 text-center"><p className="text-muted-foreground">Você ainda não publicou nenhuma vaga.</p></Card>
            ) : (
              <div className="space-y-3">
                {vagas.map((v: any) => (
                  <Card key={v.id} className="p-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold">{v.titulo}</div>
                      <div className="text-sm text-muted-foreground">{[v.cidade, v.estado].filter(Boolean).join(", ")} · {v.modalidade}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={v.status === "publicada" ? "default" : "secondary"} className="capitalize">{v.status}</Badge>
                      <Select value={v.status} onValueChange={(s) => atualizarStatusVaga(v.id, s)}>
                        <SelectTrigger className="w-[140px] h-8"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="publicada">Publicada</SelectItem>
                          <SelectItem value="rascunho">Rascunho</SelectItem>
                          <SelectItem value="encerrada">Encerrada</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="curriculos" className="mt-5">
            {!candidaturas?.length ? (
              <Card className="p-12 text-center"><p className="text-muted-foreground">Nenhum currículo recebido ainda.</p></Card>
            ) : (
              <div className="space-y-3">
                {candidaturas.map((c: any) => (
                  <Card key={c.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold">{c.candidato?.profile?.nome ?? "Candidato"}</div>
                      <div className="text-sm text-muted-foreground">Vaga: {c.vaga?.titulo} · {new Date(c.data_envio).toLocaleDateString("pt-BR")}</div>
                      {c.candidato?.experiencia && <div className="text-xs text-muted-foreground mt-1 line-clamp-2 max-w-xl">{c.candidato.experiencia}</div>}
                      {c.candidato?.curriculo_pdf_url && (
                        <a href={c.candidato.curriculo_pdf_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary-light hover:underline mt-1">
                          <ExternalLink className="h-3 w-3" /> Ver currículo PDF
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {c.candidato?.user_id && (
                        <Button asChild size="sm" variant="outline">
                          <Link to="/mensagens" search={{ com: c.candidato.user_id }}>Mensagem</Link>
                        </Button>
                      )}
                      <Select value={c.status} onValueChange={(s) => atualizarCandidatura(c.id, s)}>
                        <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {Object.entries(STATUS_LABEL).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="perfil" className="mt-5 space-y-6">
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Logo da empresa</h3>
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-lg bg-accent grid place-items-center overflow-hidden">
                  {empresa?.logo_url ? <img src={empresa.logo_url} alt="" className="h-full w-full object-cover" /> : <Building2 className="h-7 w-7 text-primary" />}
                </div>
                <FileUploader bucket="logos" accept="image/*" label="Trocar logo" publicBucket onUploaded={uploadLogo} />
              </div>
            </Card>
            <Card className="p-6 grid gap-4 md:grid-cols-2">
              <div><Label>Razão social</Label><Input value={emp.razao_social} onChange={(e) => setEmp({ ...emp, razao_social: e.target.value })} /></div>
              <div><Label>Nome fantasia</Label><Input value={emp.nome_fantasia} onChange={(e) => setEmp({ ...emp, nome_fantasia: e.target.value })} /></div>
              <div><Label>CNPJ</Label><Input value={emp.cnpj} onChange={(e) => setEmp({ ...emp, cnpj: e.target.value })} /></div>
              <div><Label>Site</Label><Input value={emp.site} onChange={(e) => setEmp({ ...emp, site: e.target.value })} /></div>
              <div><Label>Cidade</Label><Input value={emp.cidade} onChange={(e) => setEmp({ ...emp, cidade: e.target.value })} /></div>
              <div><Label>Estado</Label><Input value={emp.estado} onChange={(e) => setEmp({ ...emp, estado: e.target.value })} /></div>
              <div className="md:col-span-2"><Label>Descrição</Label><Textarea rows={4} value={emp.descricao} onChange={(e) => setEmp({ ...emp, descricao: e.target.value })} /></div>
              <div className="md:col-span-2"><Button onClick={salvarEmpresa}>Salvar</Button></div>
            </Card>
          </TabsContent>
        </Tabs>
      </section>
      <Footer />
    </div>
  );
}
