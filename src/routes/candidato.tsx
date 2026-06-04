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
import { FileUploader } from "@/components/FileUploader";
import { VagaCard } from "@/components/VagaCard";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";
import { FileText, Briefcase, User, Heart, ExternalLink } from "lucide-react";

export const Route = createFileRoute("/candidato")({
  head: () => ({ meta: [{ title: "Área do Candidato — ACRE JOBS" }] }),
  component: AreaCandidato,
});

const STATUS_LABEL: Record<string, string> = {
  recebido: "Recebido", em_analise: "Em análise", pre_selecionado: "Pré-selecionado",
  entrevista: "Entrevista", contratado: "Contratado", nao_selecionado: "Não selecionado",
};

function AreaCandidato() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  useEffect(() => { if (!loading && !user) navigate({ to: "/login" }); }, [loading, user, navigate]);

  const { data: candidato } = useQuery({
    enabled: !!user,
    queryKey: ["meu-candidato", user?.id],
    queryFn: async () => {
      const { data: c } = await supabase.from("candidatos").select("*").eq("user_id", user!.id).maybeSingle();
      if (!c) return null;
      const { data: p } = await supabase.from("profiles").select("nome, telefone, cidade, estado, avatar_url").eq("id", user!.id).maybeSingle();
      return { ...c, profile: p };
    },
  });

  const { data: candidaturas } = useQuery({
    enabled: !!candidato?.id,
    queryKey: ["minhas-candidaturas", candidato?.id],
    queryFn: async () => (await supabase.from("candidaturas").select("*, vaga:vagas(titulo, empresa:empresas(user_id, nome_fantasia, razao_social))").eq("candidato_id", candidato!.id).order("data_envio", { ascending: false })).data ?? [],
  });

  const { data: favoritas } = useQuery({
    enabled: !!user,
    queryKey: ["favoritos-vagas", user?.id],
    queryFn: async () => {
      const { data: favs } = await supabase.from("favoritos").select("referencia_id").eq("user_id", user!.id).eq("tipo", "vaga");
      const ids = (favs ?? []).map((f: any) => f.referencia_id);
      if (!ids.length) return [];
      const { data } = await supabase
        .from("vagas")
        .select("id, titulo, descricao, cidade, estado, modalidade, salario, publicada_em, empresa:empresas(nome_fantasia, razao_social, logo_url)")
        .in("id", ids);
      return data ?? [];
    },
  });

  const [form, setForm] = useState({ cpf: "", formacao: "", experiencia: "", cursos: "", habilidades: "", telefone: "", cidade: "", estado: "" });
  useEffect(() => {
    if (candidato) setForm({
      cpf: candidato.cpf ?? "",
      formacao: candidato.formacao ?? "",
      experiencia: candidato.experiencia ?? "",
      cursos: candidato.cursos ?? "",
      habilidades: (candidato.habilidades ?? []).join(", "),
      telefone: candidato.profile?.telefone ?? "",
      cidade: candidato.profile?.cidade ?? "",
      estado: candidato.profile?.estado ?? "",
    });
  }, [candidato]);

  async function salvar() {
    const { error } = await supabase.from("candidatos").update({
      cpf: form.cpf || null,
      formacao: form.formacao || null,
      experiencia: form.experiencia || null,
      cursos: form.cursos || null,
      habilidades: form.habilidades ? form.habilidades.split(",").map(s => s.trim()).filter(Boolean) : null,
    }).eq("user_id", user!.id);
    if (error) { toast.error(error.message); return; }
    await supabase.from("profiles").update({
      telefone: form.telefone || null, cidade: form.cidade || null, estado: form.estado || null,
    }).eq("id", user!.id);
    toast.success("Perfil atualizado");
    qc.invalidateQueries({ queryKey: ["meu-candidato"] });
  }

  async function onCurriculo(url: string) {
    await supabase.from("candidatos").update({ curriculo_pdf_url: url }).eq("user_id", user!.id);
    qc.invalidateQueries({ queryKey: ["meu-candidato"] });
  }
  async function onAvatar(url: string) {
    await supabase.from("profiles").update({ avatar_url: url }).eq("id", user!.id);
    qc.invalidateQueries({ queryKey: ["meu-candidato"] });
  }

  if (loading || !user) return <div className="min-h-screen"><Header /><div className="p-10">Carregando...</div></div>;

  return (
    <div className="min-h-screen flex flex-col bg-subtle">
      <Header />
      <section className="container mx-auto px-4 py-10">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-accent grid place-items-center overflow-hidden">
            {candidato?.profile?.avatar_url
              ? <img src={candidato.profile.avatar_url} alt="" className="h-full w-full object-cover" />
              : <User className="h-7 w-7 text-primary" />}
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold">Olá, {candidato?.profile?.nome ?? "candidato"}</h1>
            <p className="text-muted-foreground">Gerencie seu currículo e candidaturas</p>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-4 mt-8">
          <Card className="p-5"><div className="flex items-center gap-3"><Briefcase className="h-5 w-5 text-primary-light" /><div><div className="text-2xl font-bold">{candidaturas?.length ?? 0}</div><div className="text-xs text-muted-foreground">Candidaturas</div></div></div></Card>
          <Card className="p-5"><div className="flex items-center gap-3"><Heart className="h-5 w-5 text-primary-light" /><div><div className="text-2xl font-bold">{favoritas?.length ?? 0}</div><div className="text-xs text-muted-foreground">Vagas favoritas</div></div></div></Card>
          <Card className="p-5"><div className="flex items-center gap-3"><User className="h-5 w-5 text-primary-light" /><div><div className="text-2xl font-bold capitalize">{candidato?.plano ?? "—"}</div><div className="text-xs text-muted-foreground">Plano atual</div></div></div></Card>
          <Card className="p-5"><div className="flex items-center gap-3"><FileText className="h-5 w-5 text-primary-light" /><div><div className="text-2xl font-bold">{candidato?.curriculo_pdf_url ? "Sim" : "Não"}</div><div className="text-xs text-muted-foreground">Currículo PDF</div></div></div></Card>
        </div>

        <Tabs defaultValue="candidaturas" className="mt-8">
          <TabsList>
            <TabsTrigger value="candidaturas">Candidaturas</TabsTrigger>
            <TabsTrigger value="favoritas">Favoritas</TabsTrigger>
            <TabsTrigger value="perfil">Perfil & Currículo</TabsTrigger>
          </TabsList>

          <TabsContent value="candidaturas" className="mt-5">
            {!candidaturas?.length ? (
              <Card className="p-12 text-center">
                <p className="font-medium">Você ainda não se candidatou a nenhuma vaga.</p>
                <Button asChild className="mt-4"><Link to="/vagas">Explorar vagas</Link></Button>
              </Card>
            ) : (
              <div className="space-y-3">
                {candidaturas.map((c: any) => (
                  <Card key={c.id} className="p-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold">{c.vaga?.titulo}</div>
                      <div className="text-sm text-muted-foreground">{c.vaga?.empresa?.nome_fantasia || c.vaga?.empresa?.razao_social} · enviada em {new Date(c.data_envio).toLocaleDateString("pt-BR")}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={c.status === "contratado" ? "default" : c.status === "nao_selecionado" ? "destructive" : "secondary"}>
                        {STATUS_LABEL[c.status]}
                      </Badge>
                      {c.vaga?.empresa?.user_id && (
                        <Button asChild size="sm" variant="outline">
                          <Link to="/mensagens" search={{ com: c.vaga.empresa.user_id }}>Mensagem</Link>
                        </Button>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="favoritas" className="mt-5">
            {!favoritas?.length ? (
              <Card className="p-12 text-center text-muted-foreground">
                Nenhuma vaga favoritada ainda. Toque no <Heart className="inline h-4 w-4" /> em qualquer vaga.
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {favoritas.map((v: any) => <VagaCard key={v.id} vaga={v} />)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="perfil" className="mt-5 space-y-6">
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Arquivos</h3>
              <div className="flex flex-wrap gap-3 items-center">
                <FileUploader bucket="avatars" accept="image/*" label="Trocar foto" publicBucket onUploaded={onAvatar} />
                <FileUploader bucket="curriculos" accept="application/pdf" label="Enviar currículo PDF" onUploaded={onCurriculo} />
                {candidato?.curriculo_pdf_url && (
                  <a href={candidato.curriculo_pdf_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-primary-light hover:underline">
                    <ExternalLink className="h-4 w-4" /> Ver currículo atual
                  </a>
                )}
              </div>
            </Card>

            <Card className="p-6 grid gap-4 md:grid-cols-2">
              <div><Label>CPF</Label><Input value={form.cpf} onChange={(e) => setForm({ ...form, cpf: e.target.value })} /></div>
              <div><Label>Telefone</Label><Input value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} /></div>
              <div><Label>Cidade</Label><Input value={form.cidade} onChange={(e) => setForm({ ...form, cidade: e.target.value })} /></div>
              <div><Label>Estado</Label><Input value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value })} /></div>
              <div className="md:col-span-2"><Label>Formação</Label><Textarea value={form.formacao} onChange={(e) => setForm({ ...form, formacao: e.target.value })} /></div>
              <div className="md:col-span-2"><Label>Experiência</Label><Textarea value={form.experiencia} onChange={(e) => setForm({ ...form, experiencia: e.target.value })} rows={4} /></div>
              <div className="md:col-span-2"><Label>Cursos</Label><Textarea value={form.cursos} onChange={(e) => setForm({ ...form, cursos: e.target.value })} /></div>
              <div className="md:col-span-2"><Label>Habilidades (separadas por vírgula)</Label><Input value={form.habilidades} onChange={(e) => setForm({ ...form, habilidades: e.target.value })} placeholder="React, vendas, atendimento..." /></div>
              <div className="md:col-span-2"><Button onClick={salvar}>Salvar perfil</Button></div>
            </Card>
          </TabsContent>
        </Tabs>
      </section>
      <Footer />
    </div>
  );
}
