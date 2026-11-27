import { createContext, useContext } from 'react';
export const CatalogoContext = createContext(null);
export function useCatalogo() {
  const value = useContext(CatalogoContext);
  if (!value) throw new Error('Falta CatalogoProvider');
  return value;
}
