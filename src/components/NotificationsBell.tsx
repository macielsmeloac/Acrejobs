import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";

type Notif = { id: string; titulo: string; mensagem: string; link: string | null; lida: boolean; created_at: string };

export function NotificationsBell() {
  const { user } = useAuth();
  const [notifs, setNotifs] = useState<Notif[]>([]);

  useEffect(() => {
    if (!user) { setNotifs([]); return; }
    let active = true;
    supabase.from("notificacoes").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(20)
      .then(({ data }) => { if (active) setNotifs((data as Notif[]) ?? []); });

    const channel = supabase
      .channel("notif-" + user.id)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notificacoes", filter: `user_id=eq.${user.id}` },
        (p) => setNotifs((prev) => [p.new as Notif, ...prev].slice(0, 20)))
      .subscribe();

    return () => { active = false; supabase.removeChannel(channel); };
  }, [user]);

  const unread = notifs.filter((n) => !n.lida).length;

  async function marcarLidas() {
    if (!user || unread === 0) return;
    const ids = notifs.filter((n) => !n.lida).map((n) => n.id);
    await supabase.from("notificacoes").update({ lida: true }).in("id", ids);
    setNotifs((prev) => prev.map((n) => ({ ...n, lida: true })));
  }

  if (!user) return null;

  return (
    <Popover onOpenChange={(o) => o && marcarLidas()}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notificações">
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute top-1 right-1 h-4 min-w-4 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold px-1 grid place-items-center">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="p-3 border-b border-border font-semibold text-sm">Notificações</div>
        <div className="max-h-96 overflow-y-auto">
          {notifs.length === 0 ? (
            <div className="p-6 text-center text-sm text-muted-foreground">Sem notificações ainda.</div>
          ) : notifs.map((n) => (
            <Link key={n.id} to={n.link ?? "/"} className={`block px-4 py-3 border-b border-border/60 hover:bg-muted/50 ${n.lida ? "" : "bg-accent/40"}`}>
              <div className="text-sm font-medium">{n.titulo}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{n.mensagem}</div>
              <div className="text-[10px] text-muted-foreground mt-1">{new Date(n.created_at).toLocaleString("pt-BR")}</div>
            </Link>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
