import { createContext, useContext, type ReactElement, type ReactNode } from 'react';
import type { CatalogueComparateur } from '../../domain/comparateur/catalogue-comparateur.ts';

const ComparateurContext = createContext<CatalogueComparateur | null>(null);

export interface ProprietesComparateurProvider {
  readonly catalogue: CatalogueComparateur;
  readonly children: ReactNode;
}

export function ComparateurProvider({
  catalogue,
  children,
}: ProprietesComparateurProvider): ReactElement {
  return (
    <ComparateurContext.Provider value={catalogue}>
      {children}
    </ComparateurContext.Provider>
  );
}

export function useCatalogueComparateur(): CatalogueComparateur {
  const catalogue = useContext(ComparateurContext);
  if (catalogue === null) {
    throw new Error(
      'useCatalogueComparateur doit être utilisé dans un ComparateurProvider',
    );
  }
  return catalogue;
}
