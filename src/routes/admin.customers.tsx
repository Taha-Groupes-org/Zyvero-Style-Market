import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/customers")({ component: AdminCustomers });

function AdminCustomers() {
  const qc = useQueryClient();
  const { data: customers = [] } = useQuery({
    queryKey: ["admin", "customers"],
    queryFn: async () => (await supabase.from("customers").select("*").order("created_at", { ascending: false })).data ?? [],
  });
  async function del(id: string) {
    if (!confirm("Supprimer ce client ?")) return;
    const { error } = await supabase.from("customers").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    qc.invalidateQueries({ queryKey: ["admin"] });
  }
  return (
    <div>
      <h1 className="text-4xl">Clients</h1>
      <div className="mt-8 overflow-x-auto border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="text-left text-xs tracking-[0.15em] text-muted-foreground uppercase">
            <tr><th className="p-4">Nom</th><th>Email</th><th>Téléphone</th><th>Ville</th><th>Depuis</th><th /></tr>
          </thead>
          <tbody className="divide-y divide-border">
            {customers.map((c) => (
              <tr key={c.id}>
                <td className="p-4">{c.full_name}</td><td>{c.email}</td><td>{c.phone}</td><td>{c.city}</td>
                <td>{new Date(c.created_at).toLocaleDateString("fr-FR")}</td>
                <td className="pr-4 text-right"><button onClick={() => del(c.id)} className="p-2 hover:text-destructive" aria-label="Supprimer"><Trash2 className="h-4 w-4" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {customers.length === 0 && <p className="p-6 text-sm text-muted-foreground">Les clients apparaissent ici après leur première commande.</p>}
      </div>
    </div>
  );
}
