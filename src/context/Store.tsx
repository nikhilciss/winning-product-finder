import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode, Dispatch, SetStateAction } from "react";
import {
  seedProducts,
  defaultWeights,
  categoryNames,
  seedUsers,
  seedAlerts,
  seedReports,
} from "../data/products";
import type { Product } from "../data/products";
function useLocal<T>(
  key: string,
  initial: T,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("wpf-" + key) || "null") ?? initial
      );
    } catch {
      return initial;
    }
  });
  useEffect(
    () => localStorage.setItem("wpf-" + key, JSON.stringify(value)),
    [key, value],
  );
  return [value, setValue];
}
export { useLocal };
function useStoreValue() {
  const [products, setProducts] = useLocal<Product[]>("products", seedProducts);
  const [weights, setWeights] = useLocal("weights", defaultWeights);
  const [watchlist, setWatchlist] = useLocal<number[]>(
    "watchlist",
    [2, 10, 24],
  );
  const [comparison, setComparison] = useLocal<number[]>("compare", []);
  const [categories, setCategories] = useLocal("categories", categoryNames);
  const [inactiveCategories, setInactiveCategories] = useLocal<string[]>(
    "inactive-categories",
    [],
  );
  const [users, setUsers] = useLocal("users", seedUsers);
  const [alerts, setAlerts] = useLocal("alerts", seedAlerts);
  const [reports, setReports] = useLocal("reports", seedReports);
  const [settings, setSettings] = useLocal("settings", {
    name: "Alex Morgan",
    email: "alex@studioandco.com",
    country: "Both",
    currency: "USD",
    dark: false,
    notifications: true,
    category: "Pet Care",
    exchange: 1.36,
  });
  const [session, setSession] = useLocal("session", {
    role: "user",
    loggedIn: false,
  });
  useEffect(() => {
    const valid = new Set(products.map((p) => p.id));
    if (watchlist.some((id) => !valid.has(id)))
      setWatchlist(watchlist.filter((id) => valid.has(id)));
    if (comparison.some((id) => !valid.has(id)))
      setComparison(comparison.filter((id) => valid.has(id)));
  }, [products, watchlist, comparison]);
  const [toast, setToast] = useState("");
  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 3500);
  };
  const toggleWatch = (id: number) => {
    setWatchlist((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
    notify(
      watchlist.includes(id)
        ? "Product removed from watchlist"
        : "Product added to your watchlist",
    );
  };
  const toggleCompare = (id: number) => {
    if (!comparison.includes(id) && comparison.length >= 4) {
      notify("You can compare up to four products");
      return;
    }
    setComparison((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
    notify(
      comparison.includes(id)
        ? "Removed from comparison"
        : "Added to comparison",
    );
  };
  return {
    products,
    setProducts,
    weights,
    setWeights,
    watchlist,
    setWatchlist,
    comparison,
    setComparison,
    categories,
    setCategories,
    inactiveCategories,
    setInactiveCategories,
    users,
    setUsers,
    alerts,
    setAlerts,
    reports,
    setReports,
    settings,
    setSettings,
    session,
    setSession,
    toast,
    notify,
    toggleWatch,
    toggleCompare,
  };
}
type StoreValue = ReturnType<typeof useStoreValue>;
const Context = createContext<StoreValue | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const value = useStoreValue();
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useStore() {
  const value = useContext(Context);
  if (!value) throw new Error("Store unavailable");
  return value;
}
