'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { api } from '@/lib/api';
import type { CartItem, Product, User } from '@/lib/types';

export interface BagDropAnimationItem {
  id: string;
  imageUrl: string;
  name: string;
  price: number;
  size: string;
}

interface StoreContextValue {
  // Cart
  items: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, size: string, quantity?: number) => void;
  addLookToCart: (entries: Array<{ product: Product; size: string }>) => void;
  updateQuantity: (productId: number, size: string, quantity: number) => void;
  removeItem: (productId: number, size: string) => void;
  clearCart: () => void;
  cartCount: number;
  subtotal: number;

  // Signature Shopping Bag Drop Animation
  activeDrop: BagDropAnimationItem | null;
  bagPulse: number;

  // Auth
  user: User | null;
  authLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
  }) => Promise<User>;
  logout: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [activeDrop, setActiveDrop] = useState<BagDropAnimationItem | null>(null);
  const [bagPulse, setBagPulse] = useState(0);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const dropTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cartHydratedRef = useRef(false);

  // Hydrate cart & auth from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('manto_cart');
      if (saved) setItems(JSON.parse(saved));
    } catch {
      // ignore corrupted cart
    } finally {
      cartHydratedRef.current = true;
    }

    const token = localStorage.getItem('manto_token');
    if (token) {
      api
        .me()
        .then((res) => setUser(res.user))
        .catch(() => {
          localStorage.removeItem('manto_token');
          setUser(null);
        })
        .finally(() => setAuthLoading(false));
    } else {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!cartHydratedRef.current) return;
    try {
      localStorage.setItem('manto_cart', JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const triggerBagDrop = useCallback((product: Product, size: string) => {
    if (dropTimerRef.current) clearTimeout(dropTimerRef.current);

    setActiveDrop({
      id: `${product.id}-${Date.now()}`,
      imageUrl: product.hanger_image_url || product.image_url,
      name: product.name,
      price: product.price,
      size,
    });

    dropTimerRef.current = setTimeout(() => {
      setBagPulse((p) => p + 1);
    }, 850);

    setTimeout(() => {
      setActiveDrop((curr) =>
        curr && Date.now() - Number(curr.id.split('-').pop()) >= 1650 ? null : curr
      );
    }, 1750);
  }, []);

  const addToCart = useCallback(
    (product: Product, size: string, quantity = 1) => {
      setItems((prev) => {
        const idx = prev.findIndex(
          (i) => i.product.id === product.id && i.size === size
        );
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + quantity };
          return copy;
        }
        return [...prev, { product, size, quantity }];
      });
      triggerBagDrop(product, size);
    },
    [triggerBagDrop]
  );

  const addLookToCart = useCallback(
    (entries: Array<{ product: Product; size: string }>) => {
      setItems((prev) => {
        const next = [...prev];
        for (const entry of entries) {
          const idx = next.findIndex(
            (i) => i.product.id === entry.product.id && i.size === entry.size
          );
          if (idx >= 0) {
            next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
          } else {
            next.push({ product: entry.product, size: entry.size, quantity: 1 });
          }
        }
        return next;
      });
      if (entries[0]) {
        triggerBagDrop(entries[0].product, `${entries.length} PIECES`);
      }
    },
    [triggerBagDrop]
  );

  const updateQuantity = useCallback(
    (productId: number, size: string, quantity: number) => {
      setItems((prev) => {
        if (quantity <= 0) {
          return prev.filter(
            (i) => !(i.product.id === productId && i.size === size)
          );
        }
        return prev.map((i) =>
          i.product.id === productId && i.size === size ? { ...i, quantity } : i
        );
      });
    },
    []
  );

  const removeItem = useCallback((productId: number, size: string) => {
    setItems((prev) =>
      prev.filter((i) => !(i.product.id === productId && i.size === size))
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.login(email, password);
    localStorage.setItem('manto_token', res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      phone?: string;
      address?: string;
    }) => {
      const res = await api.register(payload);
      localStorage.setItem('manto_token', res.token);
      setUser(res.user);
      return res.user;
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // ignore
    }
    localStorage.removeItem('manto_token');
    setUser(null);
  }, []);

  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce(
    (sum, i) => sum + i.product.price * i.quantity,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        items,
        cartOpen,
        setCartOpen,
        addToCart,
        addLookToCart,
        updateQuantity,
        removeItem,
        clearCart,
        cartCount,
        subtotal,
        activeDrop,
        bagPulse,
        user,
        authLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
