import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Users, Building2 } from "lucide-react";

export const Route = createFileRoute("/cadastro")({
  head: () => ({ meta: [{ title: "Cadastro — ACRE JOBS" }] }),
  component: Cadastro,
});

function Cadastro() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<"candidato" | "empresa">("candidato");
  const [nome, setNome] = useState("");
  const [razaoSocial, setRazaoSocial] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (senha.length < 6) { toast.error("A senha deve ter ao menos 6 caracteres"); return; }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password: senha,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: { nome, role: tab, razao_social: razaoSocial || nome },
      },
    });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Conta criada! Verifique seu e-mail para confirmar.");
    navigate({ to: "/login" });
  }

  return (
    <div className="min-h-screen flex flex-col bg-subtle">
      <Header />
      <div className="flex-1 grid place-items-center px-4 py-12">
        <div className="w-full max-w-md bg-card border border-border rounded-2xl p-8 shadow-card">
          <h1 className="font-display text-2xl font-bold">Criar conta</h1>
          <p className="text-sm text-muted-foreground mt-1">Comece em menos de 1 minuto</p>

          <Tabs value={tab} onValueChange={(v) => setTab(v as any)} className="mt-6">
            <TabsList className="grid grid-cols-2 w-full">
              <TabsTrigger value="candidato"><Users className="h-4 w-4 mr-1" /> Candidato</TabsTrigger>
              <TabsTrigger value="empresa"><Building2 className="h-4 w-4 mr-1" /> Empresa</TabsTrigger>
            </TabsList>

            <form onSubmit={onSubmit} className="mt-5 space-y-4">
              <TabsContent value="candidato" className="space-y-4 mt-0">
                <div>
                  <Label htmlFor="nome">Nome completo</Label>
                  <Input id="nome" required value={nome} onChange={(e) => setNome(e.target.value)} />
                </div>
              </TabsContent>
              <TabsContent value="empresa" className="space-y-4 mt-0">
                <div>
                  <Label htmlFor="rs">Razão social</Label>
                  <Input id="rs" required value={razaoSocial} onChange={(e) => setRazaoSocial(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="nf">Nome do contato</Label>
                  <Input id="nf" required value={nome} onChange={(e) => setNome(e.target.value)} />
                </div>
              </TabsContent>

              <div>
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="senha">Senha</Label>
                <Input id="senha" type="password" required minLength={6} value={senha} onChange={(e) => setSenha(e.target.value)} />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>{loading ? "Criando..." : "Criar conta"}</Button>
            </form>
          </Tabs>

          <p className="mt-6 text-sm text-center text-muted-foreground">
            Já tem conta? <Link to="/login" className="text-primary-light font-medium">Entrar</Link>
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
}
