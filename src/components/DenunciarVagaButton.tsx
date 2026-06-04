import { useState } from "react";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

const MOTIVOS = [
  "Conteúdo enganoso",
  "Discriminação",
  "Esquema/fraude",
  "Solicitação de pagamento",
  "Dados incorretos",
  "Outro",
];

export function DenunciarVagaButton({ vagaId }: { vagaId: string }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [motivo, setMotivo] = useState(MOTIVOS[0]);
  const [descricao, setDescricao] = useState("");
  const [busy, setBusy] = useState(false);

  async function enviar() {
    if (!user) { navigate({ to: "/login" }); return; }
    setBusy(true);
    const { error } = await supabase.from("denuncias_vagas").insert({
      vaga_id: vagaId, user_id: user.id, motivo, descricao: descricao || null,
    });
    setBusy(false);
    if (error) toast.error(error.message);
    else { toast.success("Denúncia enviada. Obrigado!"); setOpen(false); setDescricao(""); }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-muted-foreground">
          <Flag className="h-4 w-4 mr-1" /> Denunciar vaga
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Denunciar esta vaga</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Motivo</Label>
            <Select value={motivo} onValueChange={setMotivo}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{MOTIVOS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Descrição (opcional)</Label>
            <Textarea rows={4} value={descricao} onChange={(e) => setDescricao(e.target.value)} maxLength={1000} />
          </div>
          <Button onClick={enviar} disabled={busy} className="w-full">Enviar denúncia</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
