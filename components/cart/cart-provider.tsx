"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type CartItem = {
  variantId: number;
  productId: number;
  slug: string;
  title: string;
  brand: string;
  image: string | null;
  storage: string | null;
  colour: string | null;
  condition: string | null;
  price: number;
  stock: number;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  ready: boolean;
  count: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => boolean;
  updateQuantity: (variantId: number, quantity: number) => void;
  removeItem: (variantId: number) => void;
  clearCart: () => void;
};

const STORAGE_KEY = "rebox-cart-v1";
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    let restoredItems: CartItem[] = [];

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) restoredItems = parsed as CartItem[];
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }

    queueMicrotask(() => {
      if (!active) return;
      setItems(restoredItems);
      setReady(true);
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">, quantity = 1) => {
      if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        item.stock < 1
      ) {
        return false;
      }

      const existing = items.find(
        (entry) => entry.variantId === item.variantId
      );
      const nextQuantity = (existing?.quantity ?? 0) + quantity;

      if (nextQuantity > item.stock) return false;

      if (existing) {
        setItems(
          items.map((entry) =>
            entry.variantId === item.variantId
              ? { ...entry, ...item, quantity: nextQuantity }
              : entry
          )
        );
      } else {
        setItems([...items, { ...item, quantity }]);
      }

      return true;
    },
    [items]
  );

  const updateQuantity = useCallback((variantId: number, quantity: number) => {
    setItems((current) =>
      current.map((item) =>
        item.variantId === variantId
          ? {
              ...item,
              quantity: Math.max(1, Math.min(item.stock, Math.floor(quantity))),
            }
          : item
      )
    );
  }, []);

  const removeItem = useCallback((variantId: number) => {
    setItems((current) => current.filter((item) => item.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      items,
      ready,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, ready, addItem, updateQuantity, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
