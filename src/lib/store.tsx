import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type CartItem = {
  slug: string;
  name: string;
  brand: string;
  size: string;
  priceMin: number;
  priceMax: number;
  imageKey: string | null;
  quantity: number;
};

export type SavedVehicle = {
  makeSlug: string;
  makeName: string;
  modelSlug: string;
  modelName: string;
  year?: string;
};

type StoreValue = {
  cart: CartItem[];
  cartCount: number;
  cartTotalMin: number;
  cartTotalMax: number;
  addToCart: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  setQuantity: (slug: string, quantity: number) => void;
  removeFromCart: (slug: string) => void;
  clearCart: () => void;
  vehicle: SavedVehicle | null;
  saveVehicle: (vehicle: SavedVehicle | null) => void;
  hydrated: boolean;
};

const CART_KEY = "cartyres.cart.v1";
const VEHICLE_KEY = "cartyres.vehicle.v1";

const StoreContext = createContext<StoreValue | null>(null);

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [vehicle, setVehicle] = useState<SavedVehicle | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setCart(read<CartItem[]>(CART_KEY, []));
    setVehicle(read<SavedVehicle | null>(VEHICLE_KEY, null));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (vehicle) localStorage.setItem(VEHICLE_KEY, JSON.stringify(vehicle));
    else localStorage.removeItem(VEHICLE_KEY);
  }, [vehicle, hydrated]);

  const addToCart = useCallback((item: Omit<CartItem, "quantity">, quantity = 1) => {
    setCart((current) => {
      const existing = current.find((row) => row.slug === item.slug);
      if (existing) {
        return current.map((row) =>
          row.slug === item.slug ? { ...row, quantity: row.quantity + quantity } : row,
        );
      }
      return [...current, { ...item, quantity }];
    });
  }, []);

  const setQuantity = useCallback((slug: string, quantity: number) => {
    setCart((current) =>
      quantity <= 0
        ? current.filter((row) => row.slug !== slug)
        : current.map((row) => (row.slug === slug ? { ...row, quantity } : row)),
    );
  }, []);

  const removeFromCart = useCallback(
    (slug: string) => setCart((current) => current.filter((row) => row.slug !== slug)),
    [],
  );

  const value = useMemo<StoreValue>(
    () => ({
      cart,
      cartCount: cart.reduce((sum, row) => sum + row.quantity, 0),
      cartTotalMin: cart.reduce((sum, row) => sum + row.priceMin * row.quantity, 0),
      cartTotalMax: cart.reduce((sum, row) => sum + row.priceMax * row.quantity, 0),
      addToCart,
      setQuantity,
      removeFromCart,
      clearCart: () => setCart([]),
      vehicle,
      saveVehicle: setVehicle,
      hydrated,
    }),
    [cart, vehicle, hydrated, addToCart, setQuantity, removeFromCart],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}
