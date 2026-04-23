import type { Ponderations } from '../ponderations';
import type { Recommandation } from '../recommandation';
import type { RegleNarratif } from './regle-narratif';
import type { Scenario } from '../scenario';

/**
 * Orchestrateur vague 2 — enrichit une Recommandation brute en déléguant
 * à la règle narrative correspondant à son scenario.
 *
 * Invariants :
 *  - Unicité : au plus une règle par Scenario dans le catalogue injecté.
 *  - Complétude : tous les Scenario doivent avoir une règle (même
 *    placeholder vide pour ceux non implémentés). Appeler `enrichir` avec
 *    un Scenario sans règle lève.
 *  - Pas d'effet de bord.
 */
export class FabriqueMateriauNarratif {
  private readonly regles: ReadonlyMap<Scenario, RegleNarratif>;

  constructor(regles: readonly RegleNarratif[]) {
    const ids = regles.map((r) => r.scenario);
    if (new Set(ids).size !== ids.length) {
      throw new Error(
        'FabriqueMateriauNarratif : plusieurs règles pour un même scenario',
      );
    }
    this.regles = new Map(regles.map((r) => [r.scenario, r]));
  }

  enrichir(
    recommandation: Recommandation,
    ponderations: Ponderations,
  ): Recommandation {
    const regle = this.regles.get(recommandation.scenario);
    if (regle === undefined) {
      throw new Error(
        `FabriqueMateriauNarratif : aucune règle pour le scenario "${recommandation.scenario}"`,
      );
    }
    return regle.enrichir(recommandation, ponderations);
  }
}
