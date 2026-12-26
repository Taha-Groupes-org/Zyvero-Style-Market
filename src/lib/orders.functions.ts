import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const orderSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().min(6).max(30),
  city: z.string().trim().min(2).max(80),
  address: z.string().trim().min(5).max(300),
  notes: z.string().trim().max(500).optional(),
  items: z
    .array(z.object({ id: z.string().uuid(), qty: z.number().int().min(1).max(20) }))
    .min(1)
    .max(30),
});

/** Public: places a cash-on-delivery order. Prices are recomputed from the database, never trusted from the browser. */
export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => orderSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ids = data.items.map((i) => i.id);
    if (new Set(ids).size !== ids.length) throw new Error("Articles dupliqués dans la commande");
    const { data: products, error } = await supabaseAdmin
      .from("products")
      .select("id, name, price, image_url, stock, is_active")
      .in("id", ids);
    if (error) throw new Error("Impossible de charger les produits");

    const lines = data.items.map((i) => {
      const p = products.find((x) => x.id === i.id);
      if (!p || !p.is_active) throw new Error("Un produit n'est plus disponible");
      if (i.qty > p.stock) throw new Error("Stock insuffisant pour un article");
      return {
        product_id: p.id,
        name: p.name,
        price: Number(p.price),
        qty: i.qty,
        image_url: p.image_url,
      };
    });
    const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const email = data.email.toLowerCase();

    const { data: customer } = await supabaseAdmin
      .from("customers")
      .upsert(
        { email, full_name: data.name, phone: data.phone, city: data.city, address: data.address },
        { onConflict: "email" },
      )
      .select("id")
      .single();

    const { data: order, error: oErr } = await supabaseAdmin
      .from("orders")
      .insert({
        customer_id: customer?.id ?? null,
        customer_name: data.name,
        customer_email: email,
        customer_phone: data.phone,
        shipping_city: data.city,
        shipping_address: data.address,
        notes: data.notes ?? null,
        items: lines,
        total,
        payment_method: "cash_on_delivery",
      })
      .select("order_number")
      .single();
    if (oErr) throw new Error("Commande impossible, réessayez");

    for (const l of lines) {
      const p = products.find((x) => x.id === l.product_id)!;
      await supabaseAdmin
        .from("products")
        .update({ stock: Math.max(0, p.stock - l.qty) })
        .eq("id", p.id);
    }
    return { orderNumber: order.order_number, total };
  });
