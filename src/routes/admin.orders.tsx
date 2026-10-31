import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatMAD } from "@/lib/cart";

export const Route = createFileRoute("/admin/orders")({ component: AdminOrders });

const statuses = [
  ["pending", "En attente"],
  ["confirmed", "Confirmée"],
  ["shipped", "Expédiée"],
  ["delivered", "Livrée"],
  ["cancelled", "Annulée"],
] as const;

type Line = { name: string; qty: number; price: number };

function AdminOrders() {
  const qc = useQueryClient();
  const [open, setOpen] = useState<string | null>(null);
  const { data: orders = [] } = useQuery({
    queryKey: ["admin", "orders"],
    queryFn: async () => (await supabase.from("orders").select("*").order("created_at", { ascending: false })).data ?? [],
  });

  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Statut mis à jour");
    qc.invalidateQueries({ queryKey: ["admin"] });
  }
  async function del(id: string) {
    if (!confirm("Supprimer cette commande ?")) return;
    const { error } = await supabase.from("orders").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    qc.invalidateQueries({ queryKey: ["admin"] });
  }

  return (
    <div>
      <h1 className="text-4xl">Commandes</h1>
      <div className="mt-8 divide-y divide-border border border-border bg-card">
        {orders.length === 0 && <p className="p-6 text-sm text-muted-foreground">Aucune commande.</p>}
        {orders.map((o) => (
          <div key={o.id} className="p-4">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <button onClick={() => setOpen(open === o.id ? null : o.id)} className="font-semibold text-primary">{o.order_number}</button>
              <span className="flex-1">{o.customer_name} · {o.shipping_city}</span>
              <span className="text-muted-foreground">{new Date(o.created_at).toLocaleDateString("fr-FR")}</span>
              <span className="text-primary">{formatMAD(Number(o.total))}</span>
              <select value={o.status} onChange={(e) => setStatus(o.id, e.target.value)} className="border border-input bg-background px-2 py-1 text-xs">
                {statuses.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
              <button onClick={() => del(o.id)} className="p-1 hover:text-destructive" aria-label="Supprimer"><Trash2 className="h-4 w-4" /></button>
            </div>
            {open === o.id && (
              <div className="mt-4 grid animate-in fade-in slide-in-from-top-2 gap-4 border-t border-border pt-4 text-sm md:grid-cols-2">
                <div className="space-y-1 text-muted-foreground">
                  <p>{o.customer_email}</p><p>{o.customer_phone}</p><p>{o.shipping_address}, {o.shipping_city}</p>
                  {o.notes && <p>Note : {o.notes}</p>}
                  <p>Paiement : à la livraison</p>
                </div>
                <div>{(o.items as Line[]).map((l, i) => <p key={i}>{l.qty} × {l.name} — {formatMAD(l.price * l.qty)}</p>)}</div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
