import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatMAD } from "@/lib/cart";

export const Route = createFileRoute("/admin/products")({ component: AdminProducts });

const field = "w-full border border-input bg-transparent px-3 py-2 text-sm outline-none focus:border-primary";

type Product = {
  id: string; name: string; slug: string; description: string | null; price: number; compare_at_price: number | null;
  image_url: string | null; category_id: string | null; stock: number; is_active: boolean; is_featured: boolean;
};

const slugify = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function AdminProducts() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const { data: products = [] } = useQuery({
    queryKey: ["admin", "products"],
    queryFn: async () => (await supabase.from("products").select("*, categories(name)").order("created_at", { ascending: false })).data ?? [],
  });
  const { data: categories = [] } = useQuery({
    queryKey: ["admin", "categories"],
    queryFn: async () => (await supabase.from("categories").select("*").order("sort_order")).data ?? [],
  });

  const refresh = () => { qc.invalidateQueries({ queryKey: ["admin"] }); qc.invalidateQueries({ queryKey: ["products"] }); };

  async function del(id: string) {
    if (!confirm("Supprimer ce produit ?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Produit supprimé");
    refresh();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-4xl">Produits</h1>
        <button onClick={() => setEditing({ is_active: true, stock: 10, price: 0 })} className="flex items-center gap-2 bg-gold px-5 py-2.5 text-xs font-semibold tracking-[0.2em] text-primary-foreground uppercase"><Plus className="h-4 w-4" /> Ajouter</button>
      </div>
      <div className="mt-8 overflow-x-auto border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="text-left text-xs tracking-[0.15em] text-muted-foreground uppercase">
            <tr><th className="p-4">Produit</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th>Statut</th><th /></tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="flex items-center gap-3 p-4"><img src={p.image_url ?? ""} alt="" className="h-12 w-10 bg-muted object-cover" />{p.name}</td>
                <td>{p.categories?.name ?? "—"}</td>
                <td className="text-primary">{formatMAD(Number(p.price))}</td>
                <td>{p.stock}</td>
                <td>{p.is_active ? "Actif" : "Masqué"}{p.is_featured ? " · ★" : ""}</td>
                <td className="pr-4 text-right whitespace-nowrap">
                  <button onClick={() => setEditing(p)} className="p-2 hover:text-primary" aria-label="Modifier"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => del(p.id)} className="p-2 hover:text-destructive" aria-label="Supprimer"><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && <ProductForm initial={editing} categories={categories} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />}
    </div>
  );
}

function ProductForm({ initial, categories, onClose, onSaved }: {
  initial: Partial<Product>; categories: { id: string; name: string }[]; onClose: () => void; onSaved: () => void;
}) {
  const [p, setP] = useState(initial);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((x) => ({ ...x, [k]: v }));

  async function upload(file: File) {
    setBusy(true);
    const path = `${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9.]/g, "")}`;
    const { error } = await supabase.storage.from("product-images").upload(path, file);
    if (error) { setBusy(false); { toast.error(error.message); return; } }
    const { data } = await supabase.storage.from("product-images").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
    set("image_url", data?.signedUrl ?? null);
    setBusy(false);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!p.name?.trim()) { toast.error("Nom requis"); return; }
    setBusy(true);
    const row = {
      name: p.name.trim(),
      slug: p.slug?.trim() || slugify(p.name),
      description: p.description ?? null,
      price: Number(p.price ?? 0),
      compare_at_price: p.compare_at_price ? Number(p.compare_at_price) : null,
      image_url: p.image_url ?? null,
      category_id: p.category_id || null,
      stock: Number(p.stock ?? 0),
      is_active: p.is_active ?? true,
      is_featured: p.is_featured ?? false,
    };
    const { error } = p.id ? await supabase.from("products").update(row).eq("id", p.id) : await supabase.from("products").insert(row);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Produit enregistré");
    onSaved();
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-background/70 backdrop-blur-sm animate-in fade-in" onClick={onClose}>
      <form onClick={(e) => e.stopPropagation()} onSubmit={save} className="h-full w-full max-w-md animate-in slide-in-from-right space-y-4 overflow-y-auto border-l border-border bg-card p-8 duration-500">
        <div className="flex justify-between"><h2 className="text-2xl">{p.id ? "Modifier" : "Nouveau produit"}</h2><button type="button" onClick={onClose}><X className="h-5 w-5" /></button></div>
        <input className={field} placeholder="Nom" value={p.name ?? ""} onChange={(e) => set("name", e.target.value)} />
        <input className={field} placeholder="Slug (auto)" value={p.slug ?? ""} onChange={(e) => set("slug", e.target.value)} />
        <textarea className={field} rows={3} placeholder="Description" value={p.description ?? ""} onChange={(e) => set("description", e.target.value)} />
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs text-muted-foreground">Prix (MAD)<input type="number" step="0.01" min="0" className={field} value={p.price ?? 0} onChange={(e) => set("price", Number(e.target.value))} /></label>
          <label className="text-xs text-muted-foreground">Prix barré<input type="number" step="0.01" min="0" className={field} value={p.compare_at_price ?? ""} onChange={(e) => set("compare_at_price", e.target.value ? Number(e.target.value) : null)} /></label>
          <label className="text-xs text-muted-foreground">Stock<input type="number" min="0" className={field} value={p.stock ?? 0} onChange={(e) => set("stock", Number(e.target.value))} /></label>
          <label className="text-xs text-muted-foreground">Catégorie
            <select className={field} value={p.category_id ?? ""} onChange={(e) => set("category_id", e.target.value || null)}>
              <option value="">—</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Image</p>
          {p.image_url && <img src={p.image_url} alt="" className="mt-2 h-40 w-32 object-cover" />}
          <input type="file" accept="image/*" className="mt-2 text-xs" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={p.is_active ?? true} onChange={(e) => set("is_active", e.target.checked)} /> Visible sur le site</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={p.is_featured ?? false} onChange={(e) => set("is_featured", e.target.checked)} /> Pièce signature (accueil)</label>
        <button disabled={busy} className="w-full bg-gold py-3 text-xs font-semibold tracking-[0.2em] text-primary-foreground uppercase disabled:opacity-50">{busy ? "…" : "Enregistrer"}</button>
      </form>
    </div>
  );
}
