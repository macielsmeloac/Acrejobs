import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

export function FavoritoButton({ vagaId, variant = "outline" as const }: { vagaId: string; variant?: "outline" | "ghost" }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [fav, setFav] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) { setFav(false); return; }
    supabase.from("favoritos").select("id").eq("user_id", user.id).eq("tipo", "vaga").eq("referencia_id", vagaId).maybeSingle()
      .then(({ data }) => setFav(!!data));
  }, [user, vagaId]);

  async function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { navigate({ to: "/login" }); return; }
    setBusy(true);
    if (fav) {
      await supabase.from("favoritos").delete().eq("user_id", user.id).eq("tipo", "vaga").eq("referencia_id", vagaId);
      setFav(false);
    } else {
      const { error } = await supabase.from("favoritos").insert({ user_id: user.id, tipo: "vaga", referencia_id: vagaId });
      if (error) toast.error(error.message);
      else setFav(true);
    }
    setBusy(false);
  }

  return (
    <Button type="button" variant={variant} size="icon" onClick={toggle} disabled={busy} aria-label="Favoritar">
      <Heart className={`h-4 w-4 ${fav ? "fill-destructive text-destructive" : ""}`} />
    </Button>
  );
}
