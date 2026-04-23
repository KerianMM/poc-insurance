import type { ReponseMatching } from '../reponse-matching';
import type { BesoinExprime } from '../besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from '../reponse-utils';

/**
 * Valeurs normalisées du contexte pour le besoin MEDECINES_DOUCES.
 */
export type ContexteMedecinesDouces = 'occasionnel' | 'regulier';

/**
 * Règle d'expression du Besoin MEDECINES_DOUCES à partir de MEDECINES_DOUCES.
 *
 * Table de décision :
 *  - MEDECINES_DOUCES = MEDECINES_DOUCES_OCCASIONNEL → 'occasionnel'
 *  - MEDECINES_DOUCES = MEDECINES_DOUCES_REGULIER    → 'regulier'
 *  - sinon (MEDECINES_DOUCES_JAMAIS ou absente) → null
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'MEDECINES_DOUCES'
 *  - eventuel === false
 *  - questionOrigine strictement égal à ['MEDECINES_DOUCES']
 *  - contexte ∈ { 'occasionnel', 'regulier' }
 */
export class RegleMedecinesDouces implements RegleExpressionBesoin {
  readonly besoinId = 'MEDECINES_DOUCES' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q9 = trouverReponse(reponses, 'MEDECINES_DOUCES');
    if (q9 === undefined) return null;
    if (contientOption(q9, 'MEDECINES_DOUCES_REGULIER')) {
      return {
        besoinId: 'MEDECINES_DOUCES',
        contexte: 'regulier',
        eventuel: false,
        questionOrigine: ['MEDECINES_DOUCES'],
      };
    }
    if (contientOption(q9, 'MEDECINES_DOUCES_OCCASIONNEL')) {
      return {
        besoinId: 'MEDECINES_DOUCES',
        contexte: 'occasionnel',
        eventuel: false,
        questionOrigine: ['MEDECINES_DOUCES'],
      };
    }
    return null;
  }
}
