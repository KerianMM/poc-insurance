import { createContext, useMemo } from 'react';
import type { ReactElement, ReactNode } from 'react';
import type { ProfilRepository } from '../../domain/profil/profil-repository.ts';

export interface ProfilContextValue {
  repository: ProfilRepository;
}

export const ProfilContext = createContext<ProfilContextValue | null>(null);

export interface ProprietesProfilProvider {
  repository: ProfilRepository;
  children: ReactNode;
}

export function ProfilProvider({
  repository,
  children,
}: ProprietesProfilProvider): ReactElement {
  const value = useMemo<ProfilContextValue>(() => ({ repository }), [repository]);
  return <ProfilContext.Provider value={value}>{children}</ProfilContext.Provider>;
}
