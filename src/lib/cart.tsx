import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  image_url: string | null;
  qty: number;
};

type CartCtx = {
  items: CartItem[];
  add: (item: Omit<CartItem, "qty">) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  total: number;
  count: number;
  saved: string[];
  toggleSaved: (id: string) => void;
  ready: boolean;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "zyvero-cart";
const SAVED_KEY = "zyvero-favorites-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed))
          setItems(
            parsed
              .filter(
                (i) =>
                  i &&
                  typeof i.id === "string" &&
                  typeof i.name === "string" &&
                  Number.isFinite(i.price) &&
                  Number.isInteger(i.qty) &&
                  i.qty > 0 &&
                  i.qty <= 20,
              )
              .slice(0, 30),
          );
      }
    } catch {}
    try {
      const raw = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
      if (Array.isArray(raw))
        setSaved(
          [...new Set<string>(raw.filter((x) => typeof x === "string" && x.length <= 100))].slice(
            0,
            100,
          ),
        );
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem(KEY, JSON.stringify(items));
      } catch {}
    }
  }, [items, ready]);

  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
      } catch {}
    }
  }, [saved, ready]);
  const toggleSaved = (id: string) =>
    setSaved((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 100 ? [...prev, id] : prev,
    );

  const add: CartCtx["add"] = (item) =>
    setItems((prev) => {
      const found = prev.find((p) => p.id === item.id);
      if (found)
        return prev.map((p) => (p.id === item.id ? { ...p, qty: Math.min(20, p.qty + 1) } : p));
      return prev.length < 30 ? [...prev, { ...item, qty: 1 }] : prev;
    });
  const setQty = (id: string, qty: number) =>
    setItems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, qty: Math.max(1, Math.min(20, qty)) } : p)),
    );
  const remove = (id: string) => setItems((prev) => prev.filter((p) => p.id !== id));
  const clear = () => setItems([]);

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const count = items.reduce((s, i) => s + i.qty, 0);

  return (
    <Ctx.Provider
      value={{ items, add, setQty, remove, clear, total, count, saved, toggleSaved, ready }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}

export const formatMAD = (n: number) =>
  `${n.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} MAD`;
