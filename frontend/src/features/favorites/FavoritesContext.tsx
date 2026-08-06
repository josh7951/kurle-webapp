import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

interface FavoritesContextValue {
  businessIds: string[];
  styleIds: string[];
  toggleBusiness: (id: string) => void;
  toggleStyle: (id: string) => void;
  isBusinessSaved: (id: string) => boolean;
  isStyleSaved: (id: string) => boolean;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [businessIds, setBusinessIds] = useState<string[]>(['b1']);
  const [styleIds, setStyleIds] = useState<string[]>(['s1', 's4']);

  const toggleBusiness = useCallback((id: string) => {
    setBusinessIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }, []);

  const toggleStyle = useCallback((id: string) => {
    setStyleIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }, []);

  const value = useMemo(
    () => ({
      businessIds,
      styleIds,
      toggleBusiness,
      toggleStyle,
      isBusinessSaved: (id: string) => businessIds.includes(id),
      isStyleSaved: (id: string) => styleIds.includes(id),
    }),
    [businessIds, styleIds, toggleBusiness, toggleStyle],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used within FavoritesProvider');
  return ctx;
}
