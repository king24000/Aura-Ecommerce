import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { api } from "@/lib/api";
import type { Cart as CartType } from "@/lib/types";
import { useAuth } from "./AuthContext";

interface CartContextValue {
  cart: CartType | null;
  loading: boolean;
  count: number;
  subtotal: number;
  refresh: () => Promise<void>;
  addItem: (productId: number, quantity: number, size?: string, color?: string) => Promise<void>;
  updateItem: (itemId: number, productId: number, quantity: number, size?: string, color?: string) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  clear: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = useState<CartType | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setCart(null);
      return;
    }
    setLoading(true);
    try {
      const c = await api.getCart();
      setCart(c);
    } catch {
      setCart(null);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addItem = useCallback(
    async (productId: number, quantity: number, size?: string, color?: string) => {
      const c = await api.addToCart({ product_id: productId, quantity, size, color });
      setCart(c);
    },
    []
  );

  const updateItem = useCallback(
    async (itemId: number, productId: number, quantity: number, size?: string, color?: string) => {
      const c = await api.updateCartItem(itemId, {
        product_id: productId,
        quantity,
        size,
        color,
      });
      setCart(c);
    },
    []
  );

  const removeItem = useCallback(async (itemId: number) => {
    const c = await api.removeCartItem(itemId);
    setCart(c);
  }, []);

  const clear = useCallback(async () => {
    const c = await api.clearCart();
    setCart(c);
  }, []);

  const count = cart?.items.reduce((sum, i) => sum + i.quantity, 0) || 0;
  const subtotal =
    cart?.items.reduce(
      (sum, i) => sum + (i.product?.effective_price || 0) * i.quantity,
      0
    ) || 0;

  return (
    <CartContext.Provider
      value={{ cart, loading, count, subtotal, refresh, addItem, updateItem, removeItem, clear }}
    >
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
