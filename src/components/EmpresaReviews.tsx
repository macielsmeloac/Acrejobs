import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Star, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

type Review = {
  id: string;
  user_id: string;
  nota: number;
  comentario: string | null;
  created_at: string;
  profile?: { nome: string | null; avatar_url: string | null } | null;
};

function Stars({ value, onChange, size = "h-5 w-5" }: { value: number; onChange?: (n: number) => void; size?: string }) {
  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(n)}
          className={onChange ? "cursor-pointer" : "cursor-default"}
          aria-label={`${n} estrela${n > 1 ? "s" : ""}`}
        >
          <Star className={`${size} ${n <= value ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
        </button>
      ))}
    </div>
  );
}

export function EmpresaReviews({ empresaId }: { empresaId: string }) {
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [nota, setNota] = useState(0);
  const [comentario, setComentario] = useState("");
  const [busy, setBusy] = useState(false);

  const { data: reviews } = useQuery({
    queryKey: ["empresa-reviews", empresaId],
    queryFn: async () => {
      const { data } = await supabase
        .from("avaliacoes_empresas")
        .select("*")
        .eq("empresa_id", empresaId)
        .order("created_at", { ascending: false });
      if (!data?.length) return [] as Review[];
      const ids = Array.from(new Set(data.map((r) => r.user_id)));
      const { data: profs } = await supabase.from("profiles").select("id, nome, avatar_url").in("id", ids);
      const map = new Map((profs ?? []).map((p: any) => [p.id, p]));
      return data.map((r: any) => ({ ...r, profile: map.get(r.user_id) })) as Review[];
    },
  });

  const minha = reviews?.find((r) => r.user_id === user?.id);
  const media = reviews?.length ? reviews.reduce((s, r) => s + r.nota, 0) / reviews.length : 0;

  async function enviar() {
    if (!user) { navigate({ to: "/login" }); return; }
    if (role !== "candidato") { toast.error("Apenas candidatos podem avaliar empresas"); return; }
    if (nota < 1) { toast.error("Selecione uma nota"); return; }
    setBusy(true);
    const { error } = await supabase
      .from("avaliacoes_empresas")
      .upsert({ empresa_id: empresaId, user_id: user.id, nota, comentario: comentario || null }, { onConflict: "empresa_id,user_id" });
    setBusy(false);
    if (error) toast.error(error.message);
    else {
      toast.success("Avaliação enviada");
      setNota(0); setComentario("");
      qc.invalidateQueries({ queryKey: ["empresa-reviews", empresaId] });
    }
  }

  async function excluir(id: string) {
    const { error } = await supabase.from("avaliacoes_empresas").delete().eq("id", id);
    if (error) toast.error(error.message);
    else qc.invalidateQueries({ queryKey: ["empresa-reviews", empresaId] });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Stars value={Math.round(media)} />
        <span className="text-sm text-muted-foreground">
          {reviews?.length ? `${media.toFixed(1)} · ${reviews.length} avaliação${reviews.length > 1 ? "ões" : ""}` : "Sem avaliações ainda"}
        </span>
      </div>

      {!minha && (
        <Card className="p-5">
          <h3 className="font-semibold mb-3">Deixe sua avaliação</h3>
          <Stars value={nota} onChange={setNota} />
          <Textarea
            className="mt-3"
            rows={3}
            placeholder="Conte sua experiência (opcional)"
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            maxLength={1000}
          />
          <Button className="mt-3" onClick={enviar} disabled={busy}>Enviar avaliação</Button>
        </Card>
      )}

      <div className="space-y-3">
        {reviews?.map((r) => (
          <Card key={r.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-accent overflow-hidden grid place-items-center text-sm font-semibold">
                  {r.profile?.avatar_url ? <img src={r.profile.avatar_url} alt="" className="h-full w-full object-cover" /> : (r.profile?.nome?.[0] ?? "?")}
                </div>
                <div>
                  <div className="font-medium text-sm">{r.profile?.nome ?? "Anônimo"}</div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Stars value={r.nota} size="h-3.5 w-3.5" />
                    <span className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString("pt-BR")}</span>
                  </div>
                </div>
              </div>
              {r.user_id === user?.id && (
                <Button variant="ghost" size="icon" onClick={() => excluir(r.id)} aria-label="Excluir"><Trash2 className="h-4 w-4" /></Button>
              )}
            </div>
            {r.comentario && <p className="text-sm mt-3 whitespace-pre-wrap">{r.comentario}</p>}
          </Card>
        ))}
      </div>
    </div>
  );
}
