import { useCallback, useState } from 'react';
import type { Ajustement } from '../../domain/comparateur/ajustement.ts';
import type { Comparaison } from '../../domain/comparateur/comparaison.ts';
import type { Gamme } from '../../domain/comparateur/gamme.ts';
import {
  appliquerAjustement,
  ouvrirComparaison,
  reinitialiserColonne,
} from '../../domain/comparateur/comparaison-service.ts';
import { useCatalogueComparateur } from './comparateur-context.tsx';

export interface EtatComparaison {
  readonly comparaison: Comparaison;
  readonly ajuster: (gamme: Gamme, ajustement: Ajustement) => void;
  readonly reinitialiser: (gamme: Gamme) => void;
}

export function useComparaison(offreRecommandeeId: string): EtatComparaison {
  const catalogue = useCatalogueComparateur();
  const [comparaison, setComparaison] = useState<Comparaison>(() =>
    ouvrirComparaison(offreRecommandeeId, catalogue),
  );

  const ajuster = useCallback(
    (gamme: Gamme, ajustement: Ajustement) => {
      setComparaison((c) => appliquerAjustement(c, gamme, ajustement, catalogue));
    },
    [catalogue],
  );

  const reinitialiser = useCallback(
    (gamme: Gamme) => {
      setComparaison((c) => reinitialiserColonne(c, gamme));
    },
    [],
  );

  return { comparaison, ajuster, reinitialiser };
}
