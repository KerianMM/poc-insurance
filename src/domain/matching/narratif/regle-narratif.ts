import type { Ponderations } from '../ponderations';
import type { Recommandation } from '../recommandation';
import type { Scenario } from '../scenario';

/**
 * Port interne au contexte Matching — vague 2.
 *
 * Une règle par Scenario. Prend la Recommandation brute (scoring + sélection)
 * et retourne une Recommandation enrichie du matériau narratif
 * (angle, pointsForts, friction, socle sur chaque OffreRecommandee).
 *
 * Invariants :
 *  - Pure fonction : pas d'effet de bord ; pas de mutation de l'input.
 *  - Le scenario de sortie est identique à celui d'entrée.
 *  - Les champs non narratifs (offre, rang, evaluations) sont préservés.
 */
export interface RegleNarratif {
  readonly scenario: Scenario;
  enrichir(
    recommandation: Recommandation,
    ponderations: Ponderations,
  ): Recommandation;
}
