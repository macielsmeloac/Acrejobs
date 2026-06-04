import { Link } from "@tanstack/react-router";
import { Briefcase } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/30 mt-20">
      <div className="container mx-auto px-4 py-12 grid gap-8 md:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center gap-2 font-display font-bold">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Briefcase className="h-4 w-4" />
            </span>
            ACRE <span className="text-primary-light">JOBS</span>
          </Link>
          <p className="mt-3 text-sm text-muted-foreground max-w-xs">
            A plataforma de emprego do Acre. Vagas organizadas, processos transparentes.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-sm mb-3">Para Candidatos</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/vagas" className="hover:text-foreground">Buscar vagas</Link></li>
            <li><Link to="/cadastro" className="hover:text-foreground">Criar currículo</Link></li>
            <li><Link to="/planos" className="hover:text-foreground">Planos</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-sm mb-3">Para Empresas</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/empresas" className="hover:text-foreground">Empresas</Link></li>
            <li><Link to="/cadastro" className="hover:text-foreground">Publicar vaga</Link></li>
            <li><Link to="/planos" className="hover:text-foreground">Assinaturas</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-sm mb-3">Plataforma</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>contato@acrejobs.com.br</li>
            <li>Rio Branco, AC</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} ACRE JOBS — Todos os direitos reservados.
      </div>
    </footer>
  );
}
