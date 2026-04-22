import type { OffreRecommandee } from './offre-recommandee';
import type { Scenario } from './scenario';

/**
 * Sortie du matching — 1 ou 2 offres retenues et le scénario déclenché.
 *
 * Invariants :
 *  - 1 ≤ offres.length ≤ 2
 *  - offres[0].rang === 1
 *  - si offres[1] existe, offres[1].rang === 2
 *  - scenario MINIMAL impose 2 offres (angles opposés sur le socle)
 *  - scenario CONVERGENT impose 1 seule offre (bascule automatique)
 */
export interface Recommandation {
  scenario: Scenario;
  offres: readonly OffreRecommandee[];
}
