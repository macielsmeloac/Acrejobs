import { Link } from "@tanstack/react-router";
import { MapPin, Briefcase, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { FavoritoButton } from "@/components/FavoritoButton";

export interface VagaCardData {
  id: string;
  titulo: string;
  cidade: string | null;
  estado: string | null;
  modalidade: string;
  salario: number | null;
  publicada_em: string;
  empresa?: { nome_fantasia: string | null; razao_social: string; logo_url: string | null } | null;
}

export function VagaCard({ vaga }: { vaga: VagaCardData }) {
  const empresa = vaga.empresa?.nome_fantasia || vaga.empresa?.razao_social || "Empresa";
  const local = [vaga.cidade, vaga.estado].filter(Boolean).join(", ") || "Não informado";
  const dias = Math.floor((Date.now() - new Date(vaga.publicada_em).getTime()) / 86400000);

  return (
    <Card className="group relative p-5 hover:shadow-elegant hover:border-primary-light/40 transition-all h-full flex flex-col gap-3">
      <div className="absolute top-3 right-3 z-10"><FavoritoButton vagaId={vaga.id} variant="ghost" /></div>
      <Link to="/vagas/$id" params={{ id: vaga.id }} className="flex flex-col gap-3 h-full">
        <div className="flex items-start gap-3 pr-8">
          <div className="h-11 w-11 shrink-0 rounded-lg bg-secondary grid place-items-center overflow-hidden">
            {vaga.empresa?.logo_url ? (
              <img src={vaga.empresa.logo_url} alt={empresa} className="h-full w-full object-cover" />
            ) : (
              <Briefcase className="h-5 w-5 text-muted-foreground" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold leading-tight line-clamp-2 group-hover:text-primary-light transition-colors">
              {vaga.titulo}
            </h3>
            <p className="text-sm text-muted-foreground truncate">{empresa}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{local}</span>
          <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{dias === 0 ? "hoje" : `${dias}d`}</span>
        </div>

        <div className="mt-auto flex items-center justify-between pt-2">
          <Badge variant="secondary" className="capitalize">{vaga.modalidade}</Badge>
          {vaga.salario && (
            <span className="text-sm font-semibold text-primary-light">
              R$ {Number(vaga.salario).toLocaleString("pt-BR")}
            </span>
          )}
        </div>
      </Link>
    </Card>
  );
}
