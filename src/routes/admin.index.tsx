import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { formatMAD } from "@/lib/cart";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

function Dashboard() {
  const { data } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => {
      const [p, o, c] = await Promise.all([
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("id, order_number, customer_name, total, status, created_at").order("created_at", { ascending: false }),
        supabase.from("customers").select("id", { count: "exact", head: true }),
      ]);
      const orders = o.data ?? [];
      return {
        products: p.count ?? 0,
        customers: c.count ?? 0,
        orders: orders.length,
        revenue: orders.filter((x) => x.status !== "cancelled").reduce((s, x) => s + Number(x.total), 0),
        pending: orders.filter((x) => x.status === "pending").length,
        recent: orders.slice(0, 6),
      };
    },
  });

  const cards = [
    { label: "Chiffre d'affaires", value: formatMAD(data?.revenue ?? 0) },
    { label: "Commandes", value: data?.orders ?? 0 },
    { label: "En attente", value: data?.pending ?? 0 },
    { label: "Produits", value: data?.products ?? 0 },
    { label: "Clients", value: data?.customers ?? 0 },
  ];

  return (
    <div>
      <h1 className="text-4xl">Tableau de bord</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c, i) => (
          <div key={c.label} className="animate-fade-up border border-border bg-card p-5" style={{ animationDelay: `${i * 80}ms` }}>
            <p className="text-xs tracking-[0.2em] text-muted-foreground uppercase">{c.label}</p>
            <p className="mt-3 font-display text-3xl text-primary">{c.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-10 border border-border bg-card p-6">
        <div className="flex justify-between"><h2 className="text-2xl">Dernières commandes</h2><Link to="/admin/orders" className="text-sm text-primary">Tout voir</Link></div>
        <div className="mt-4 divide-y divide-border">
          {(data?.recent ?? []).map((o) => (
            <div key={o.id} className="flex justify-between py-3 text-sm">
              <span>{o.order_number} · {o.customer_name}</span>
              <span className="text-muted-foreground">{o.status}</span>
              <span className="text-primary">{formatMAD(Number(o.total))}</span>
            </div>
          ))}
          {data?.recent.length === 0 && <p className="py-3 text-sm text-muted-foreground">Aucune commande pour l'instant.</p>}
        </div>
      </div>
    </div>
  );
}
