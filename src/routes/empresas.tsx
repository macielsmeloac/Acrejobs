import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { supabase } from "@/integrations/supabase/client";
import { Building2 } from "lucide-react";

export const Route = createFileRoute("/empresas")({
  head: () => ({ meta: [{ title: "Empresas — ACRE JOBS" }] }),
  component: Empresas,
});

function Empresas() {
  const { data } = useQuery({
    queryKey: ["empresas-all"],
    queryFn: async () => {
      const { data } = await supabase.from("empresas").select("id, nome_fantasia, razao_social, logo_url, cidade, estado, descricao");
      return data ?? [];
    },
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <section className="bg-hero text-primary-foreground py-14">
        <div className="container mx-auto px-4">
          <h1 className="font-display text-3xl md:text-4xl font-bold">Empresas no Acre</h1>
          <p className="mt-2 text-white/80">{data?.length ?? 0} empresas cadastradas</p>
        </div>
      </section>
      <section className="container mx-auto px-4 py-10">
        {!data?.length ? (
          <p className="text-muted-foreground">Nenhuma empresa cadastrada.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((e) => (
              <Link key={e.id} to="/empresas/$id" params={{ id: e.id }} className="bg-card border border-border rounded-xl p-5 hover:shadow-card hover:border-primary-light/40 transition-all">
                <div className="flex items-center gap-3 mb-3">
                  <div className="h-12 w-12 rounded-lg bg-secondary grid place-items-center overflow-hidden">
                    {e.logo_url ? <img src={e.logo_url} alt="" className="h-full w-full object-cover" /> : <Building2 className="h-5 w-5 text-muted-foreground" />}
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{e.nome_fantasia || e.razao_social}</div>
                    <div className="text-xs text-muted-foreground">{[e.cidade, e.estado].filter(Boolean).join(", ") || "Acre"}</div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-3">{e.descricao || "—"}</p>
              </Link>
            ))}
          </div>
        )}
      </section>
      <Footer />
    </div>
  );
}
