import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, MessageCircle, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

export const Route = createFileRoute("/mensagens")({
  head: () => ({ meta: [{ title: "Mensagens — ACRE JOBS" }] }),
  validateSearch: (s: Record<string, unknown>) => ({ com: typeof s.com === "string" ? s.com : undefined }),
  component: MensagensPage,
});

type Msg = { id: string; sender_id: string; receiver_id: string; conteudo: string; lida: boolean; created_at: string };

function MensagensPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { com } = Route.useSearch();
  const [active, setActive] = useState<string | undefined>(com);
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (!loading && !user) navigate({ to: "/login" }); }, [loading, user, navigate]);
  useEffect(() => { if (com) setActive(com); }, [com]);

  const { data: messages } = useQuery({
    enabled: !!user,
    queryKey: ["minhas-mensagens", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("mensagens")
        .select("*")
        .or(`sender_id.eq.${user!.id},receiver_id.eq.${user!.id}`)
        .order("created_at", { ascending: true });
      return (data ?? []) as Msg[];
    },
  });

  // Realtime
  useEffect(() => {
    if (!user) return;
    const ch = supabase
      .channel("msgs-" + user.id)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "mensagens", filter: `receiver_id=eq.${user.id}` },
        () => qc.invalidateQueries({ queryKey: ["minhas-mensagens", user.id] }))
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "mensagens", filter: `sender_id=eq.${user.id}` },
        () => qc.invalidateQueries({ queryKey: ["minhas-mensagens", user.id] }))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user, qc]);

  const conversas = useMemo(() => {
    const map = new Map<string, { otherId: string; last: Msg; unread: number }>();
    (messages ?? []).forEach((m) => {
      const otherId = m.sender_id === user?.id ? m.receiver_id : m.sender_id;
      const cur = map.get(otherId);
      const unread = (cur?.unread ?? 0) + (m.receiver_id === user?.id && !m.lida ? 1 : 0);
      if (!cur || new Date(m.created_at) > new Date(cur.last.created_at)) {
        map.set(otherId, { otherId, last: m, unread });
      } else {
        map.set(otherId, { ...cur, unread });
      }
    });
    return Array.from(map.values()).sort((a, b) => +new Date(b.last.created_at) - +new Date(a.last.created_at));
  }, [messages, user]);

  const otherIds = useMemo(() => {
    const ids = new Set(conversas.map((c) => c.otherId));
    if (active) ids.add(active);
    return Array.from(ids);
  }, [conversas, active]);

  const { data: profiles } = useQuery({
    enabled: otherIds.length > 0,
    queryKey: ["chat-profiles", otherIds.join(",")],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("id, nome, avatar_url").in("id", otherIds);
      return new Map((data ?? []).map((p: any) => [p.id, p]));
    },
  });

  const activeMsgs = (messages ?? []).filter(
    (m) => active && (m.sender_id === active || m.receiver_id === active),
  );

  // Mark as read
  useEffect(() => {
    if (!user || !active || !activeMsgs.length) return;
    const unread = activeMsgs.filter((m) => m.receiver_id === user.id && !m.lida).map((m) => m.id);
    if (!unread.length) return;
    supabase.from("mensagens").update({ lida: true }).in("id", unread).then(() => {});
  }, [user, active, activeMsgs]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [activeMsgs.length, active]);

  async function enviar() {
    if (!user || !active || !text.trim()) return;
    const conteudo = text.trim().slice(0, 2000);
    setText("");
    const { error } = await supabase.from("mensagens").insert({ sender_id: user.id, receiver_id: active, conteudo });
    if (error) toast.error(error.message);
    else qc.invalidateQueries({ queryKey: ["minhas-mensagens", user.id] });
  }

  if (loading || !user) return <div className="min-h-screen"><Header /><div className="p-10">Carregando...</div></div>;

  const activeProfile = active ? profiles?.get(active) : null;

  return (
    <div className="min-h-screen flex flex-col bg-subtle">
      <Header />
      <section className="container mx-auto px-4 py-8 flex-1">
        <h1 className="font-display text-2xl font-bold mb-4 flex items-center gap-2"><MessageCircle className="h-6 w-6 text-primary" /> Mensagens</h1>

        <Card className="grid md:grid-cols-[280px_1fr] overflow-hidden min-h-[600px]">
          <aside className={`border-r border-border bg-background ${active ? "hidden md:block" : ""}`}>
            {conversas.length === 0 ? (
              <div className="p-6 text-sm text-muted-foreground">Sem conversas ainda.</div>
            ) : conversas.map((c) => {
              const p = profiles?.get(c.otherId);
              return (
                <button
                  key={c.otherId}
                  onClick={() => setActive(c.otherId)}
                  className={`w-full text-left p-3 border-b border-border/60 hover:bg-muted/50 flex items-center gap-3 ${active === c.otherId ? "bg-accent/50" : ""}`}
                >
                  <div className="h-10 w-10 rounded-full bg-accent grid place-items-center text-sm font-semibold overflow-hidden shrink-0">
                    {p?.avatar_url ? <img src={p.avatar_url} alt="" className="h-full w-full object-cover" /> : (p?.nome?.[0] ?? "?")}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-medium text-sm truncate">{p?.nome ?? "Usuário"}</div>
                      {c.unread > 0 && <span className="h-5 min-w-5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold px-1 grid place-items-center">{c.unread}</span>}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">{c.last.conteudo}</div>
                  </div>
                </button>
              );
            })}
          </aside>

          <div className={`flex flex-col ${active ? "" : "hidden md:flex"}`}>
            {!active ? (
              <div className="flex-1 grid place-items-center text-muted-foreground text-sm">Selecione uma conversa</div>
            ) : (
              <>
                <div className="border-b border-border p-3 flex items-center gap-3">
                  <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setActive(undefined)}><ArrowLeft className="h-4 w-4" /></Button>
                  <div className="h-9 w-9 rounded-full bg-accent grid place-items-center text-sm font-semibold overflow-hidden">
                    {activeProfile?.avatar_url ? <img src={activeProfile.avatar_url} alt="" className="h-full w-full object-cover" /> : (activeProfile?.nome?.[0] ?? "?")}
                  </div>
                  <div className="font-medium">{activeProfile?.nome ?? "Usuário"}</div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-subtle/50">
                  {activeMsgs.length === 0 && <div className="text-center text-sm text-muted-foreground py-10">Envie a primeira mensagem.</div>}
                  {activeMsgs.map((m) => {
                    const mine = m.sender_id === user.id;
                    return (
                      <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm whitespace-pre-wrap ${mine ? "bg-primary text-primary-foreground rounded-br-sm" : "bg-background border border-border rounded-bl-sm"}`}>
                          {m.conteudo}
                          <div className={`text-[10px] mt-1 ${mine ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                            {new Date(m.created_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={endRef} />
                </div>

                <form onSubmit={(e) => { e.preventDefault(); enviar(); }} className="border-t border-border p-3 flex gap-2 bg-background">
                  <Input placeholder="Digite sua mensagem..." value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} />
                  <Button type="submit" disabled={!text.trim()}><Send className="h-4 w-4" /></Button>
                </form>
              </>
            )}
          </div>
        </Card>
      </section>
      <Footer />
    </div>
  );
}
