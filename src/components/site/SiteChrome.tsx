import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { contentQuery } from "@/lib/store";

export function Header() {
  const { count } = useCart();
  const { data: content } = useQuery(contentQuery());
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", on);
    return () => window.removeEventListener("scroll", on);
  }, []);
  const links = [
    { to: "/shop", label: "Boutique" },
    { to: "/about", label: "Maison" },
  ] as const;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="overflow-hidden border-b border-border bg-card py-2 text-xs tracking-[0.3em] text-muted-foreground uppercase">
        <div className="flex w-max animate-marquee gap-16 whitespace-nowrap">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i}>{content?.announcement ?? "Zyvéro · Maison d'accessoires"}</span>
          ))}
        </div>
      </div>
      <nav
        className={`transition-all duration-500 ${scrolled ? "bg-background/85 py-3 backdrop-blur-xl border-b border-border" : "py-6"}`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
          <Link to="/" className="font-display text-3xl tracking-[0.25em] text-gold">
            ZYVÉRO
          </Link>
          <div className="hidden items-center gap-10 md:flex">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="group relative text-sm tracking-[0.2em] uppercase text-foreground/80 transition-colors hover:text-primary"
                activeProps={{ className: "text-primary" }}
              >
                {l.label}
                <span className="absolute -bottom-1 left-0 h-px w-0 bg-primary transition-all duration-500 group-hover:w-full" />
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <Link to="/cart" className="relative p-2 text-foreground transition-transform hover:scale-110" aria-label="Panier">
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 animate-in zoom-in items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                  {count}
                </span>
              )}
            </Link>
            <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
        {open && (
          <div className="animate-in slide-in-from-top flex flex-col gap-4 border-t border-border bg-background px-6 py-6 md:hidden">
            {links.map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="text-lg tracking-[0.2em] uppercase">
                {l.label}
              </Link>
            ))}
          </div>
        )}
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-3">
        <div>
          <p className="font-display text-3xl tracking-[0.25em] text-gold">ZYVÉRO</p>
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">Lunettes, bracelets et accessoires d'exception.</p>
        </div>
        <div className="flex flex-col gap-2 text-sm text-muted-foreground">
          <Link to="/shop" className="hover:text-primary">Boutique</Link>
          <Link to="/about" className="hover:text-primary">Maison</Link>
          <Link to="/cart" className="hover:text-primary">Panier</Link>
        </div>
        <p className="text-sm text-muted-foreground md:text-right">© {new Date().getFullYear()} Zyvéro. Tous droits réservés.</p>
      </div>
    </footer>
  );
}
