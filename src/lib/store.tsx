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
  key: string; // slug or slug:variantId
  slug: string;
  name: string;
  brand: string;
  size: string;
  variantId: string | null;
  variantLabel: string | null;
  /** Price per tyre when it was added; the server re-checks before ordering. */
  unitPrice: number | null;
  imageUrl: string | null;
  quantity: number;
};

export const cartKey = (slug: string, variantId: string | null) => (variantId ? `${slug}:${variantId}` : slug);

// Baskets saved before confirmed pricing carried priceMin/priceMax; keep them,
// but treat their price as unknown so the cart re-checks and warns.
function migrate(rows: unknown[]): CartItem[] {
  return rows.flatMap((raw) => {
    const r = raw as Partial<CartItem> & { slug?: string };
    if (!r.slug) return [];
    const variantId = r.variantId ?? null;
    return [{ key: r.key ?? cartKey(r.slug, variantId), slug: r.slug, name: r.name ?? r.slug, brand: r.brand ?? "", size: r.size ?? "",
      variantId, variantLabel: r.variantLabel ?? null, unitPrice: typeof r.unitPrice === "number" ? r.unitPrice : null,
      imageUrl: r.imageUrl ?? null, quantity: Math.max(1, Number(r.quantity) || 1) }];
  });
}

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
  addToCart: (item: Omit<CartItem, "quantity" | "key">, quantity?: number) => void;
  setQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  updateUnitPrice: (key: string, unitPrice: number | null) => void;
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
    setCart(migrate(read<unknown[]>(CART_KEY, [])));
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

  const addToCart = useCallback((item: Omit<CartItem, "quantity" | "key">, quantity = 1) => {
    const key = cartKey(item.slug, item.variantId);
    setCart((current) => {
      const existing = current.find((row) => row.key === key);
      if (existing) {
        return current.map((row) =>
          row.key === key ? { ...row, unitPrice: item.unitPrice, quantity: row.quantity + quantity } : row,
        );
      }
      return [...current, { ...item, key, quantity }];
    });
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    setCart((current) =>
      quantity <= 0
        ? current.filter((row) => row.key !== key)
        : current.map((row) => (row.key === key ? { ...row, quantity } : row)),
    );
  }, []);

  const removeFromCart = useCallback(
    (key: string) => setCart((current) => current.filter((row) => row.key !== key)),
    [],
  );

  const updateUnitPrice = useCallback(
    (key: string, unitPrice: number | null) =>
      setCart((current) => current.map((row) => (row.key === key ? { ...row, unitPrice } : row))),
    [],
  );

  const value = useMemo<StoreValue>(
    () => ({
      cart,
      cartCount: cart.reduce((sum, row) => sum + row.quantity, 0),
      addToCart,
      setQuantity,
      removeFromCart,
      updateUnitPrice,
      clearCart: () => setCart([]),
      vehicle,
      saveVehicle: setVehicle,
      hydrated,
    }),
    [cart, vehicle, hydrated, addToCart, setQuantity, removeFromCart, updateUnitPrice],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}
