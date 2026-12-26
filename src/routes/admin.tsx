import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingCart,
  Users,
  FileText,
  LogOut,
  Store,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/admin-login" });
    const { data: ok } = await supabase.rpc("is_admin", { _user_id: data.user.id });
    if (!ok) throw redirect({ to: "/admin-login" });
    return { adminEmail: data.user.email };
  },
  head: () => ({
    meta: [
      { title: "Tableau de bord — Zyvéro Admin" },
      { name: "description", content: "Administration privée Zyvéro." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Zyvéro Admin" },
      { property: "og:description", content: "Administration privée." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminLayout,
});

const nav = [
  { to: "/admin", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
  { to: "/admin/products", label: "Produits", icon: Package },
  { to: "/admin/categories", label: "Catégories", icon: Tags },
  { to: "/admin/orders", label: "Commandes", icon: ShoppingCart },
  { to: "/admin/customers", label: "Clients", icon: Users },
  { to: "/admin/content", label: "Contenu du site", icon: FileText },
] as const;

function AdminLayout() {
  const { adminEmail } = Route.useRouteContext();
  const navigate = useNavigate();
  const qc = useQueryClient();

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/admin-login", replace: true });
  }

  return (
    <div className="z-admin flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar p-6 md:flex">
        <p className="font-display text-2xl tracking-[0.25em] text-gold">ZYVÉRO</p>
        <p className="mt-1 text-[10px] tracking-[0.3em] text-muted-foreground uppercase">
          Super Admin
        </p>
        <nav className="mt-10 flex flex-1 flex-col gap-1">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: "exact" in n }}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
              activeProps={{ className: "bg-sidebar-accent text-sidebar-primary" }}
            >
              <n.icon className="h-4 w-4" /> {n.label}
            </Link>
          ))}
        </nav>
        <Link
          to="/"
          className="flex items-center gap-3 px-3 py-2 text-sm text-muted-foreground hover:text-primary"
        >
          <Store className="h-4 w-4" /> Voir le site
        </Link>
        <p className="mt-4 truncate text-xs text-muted-foreground">{adminEmail}</p>
        <button
          onClick={signOut}
          className="mt-2 flex items-center gap-3 px-3 py-2 text-sm text-muted-foreground hover:text-destructive"
        >
          <LogOut className="h-4 w-4" /> Déconnexion
        </button>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="flex gap-2 overflow-x-auto border-b border-border p-3 md:hidden">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="shrink-0 rounded-md px-3 py-2 text-xs"
              activeOptions={{ exact: "exact" in n }}
              activeProps={{ className: "bg-sidebar-accent text-primary" }}
            >
              {n.label}
            </Link>
          ))}
          <button onClick={signOut} className="shrink-0 px-3 text-xs text-destructive">
            Sortir
          </button>
        </div>
        <div className="p-6 md:p-10">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
