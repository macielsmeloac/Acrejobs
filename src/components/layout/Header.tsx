import { Link } from "@tanstack/react-router";
import { Briefcase, Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { NotificationsBell } from "@/components/NotificationsBell";

const links = [
  { to: "/vagas", label: "Vagas" },
  { to: "/empresas", label: "Empresas" },
  { to: "/planos", label: "Planos" },
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const { user, role, signOut } = useAuth();
  const dashHref = role === "empresa" ? "/empresa" : role === "admin" ? "/admin" : "/candidato";

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-display font-bold text-lg">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Briefcase className="h-4 w-4" />
          </span>
          <span>ACRE <span className="text-primary-light">JOBS</span></span>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-muted-foreground">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className="hover:text-foreground transition-colors" activeProps={{ className: "text-foreground" }}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          {user ? (
            <>
              <NotificationsBell />
              <Button asChild variant="ghost" size="sm"><Link to="/mensagens">Mensagens</Link></Button>
              <Button asChild variant="ghost" size="sm"><Link to={dashHref}>Minha área</Link></Button>
              <Button size="sm" variant="outline" onClick={() => signOut()}>Sair</Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm"><Link to="/login">Entrar</Link></Button>
              <Button asChild size="sm"><Link to="/cadastro">Cadastrar</Link></Button>
            </>
          )}
        </div>

        <div className="md:hidden flex items-center gap-1">
          {user && <NotificationsBell />}
          <button onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-background">
          <div className="container mx-auto flex flex-col gap-2 px-4 py-4">
            {links.map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="py-2 text-sm font-medium">{l.label}</Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
              {user ? (
                <>
                  <Button asChild variant="outline" size="sm"><Link to={dashHref}>Minha área</Link></Button>
                  <Button size="sm" onClick={() => signOut()}>Sair</Button>
                </>
              ) : (
                <>
                  <Button asChild variant="outline" size="sm"><Link to="/login">Entrar</Link></Button>
                  <Button asChild size="sm"><Link to="/cadastro">Cadastrar</Link></Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
