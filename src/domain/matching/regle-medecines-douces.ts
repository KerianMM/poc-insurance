import type { ReponseMatching } from './reponse-matching';
import type { BesoinExprime } from './besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from './reponse-utils';

/**
 * Valeurs normalisées du contexte pour le besoin MEDECINES_DOUCES.
 */
export type ContexteMedecinesDouces = 'occasionnel' | 'regulier';

/**
 * Règle d'expression du Besoin MEDECINES_DOUCES à partir de Q9.
 *
 * Table de décision :
 *  - Q9 = Q9_OCCASIONNEL → 'occasionnel'
 *  - Q9 = Q9_REGULIER    → 'regulier'
 *  - sinon (Q9_JAMAIS ou absente) → null
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'MEDECINES_DOUCES'
 *  - eventuel === false
 *  - questionOrigine strictement égal à ['Q9']
 *  - contexte ∈ { 'occasionnel', 'regulier' }
 */
export class RegleMedecinesDouces implements RegleExpressionBesoin {
  readonly besoinId = 'MEDECINES_DOUCES' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q9 = trouverReponse(reponses, 'Q9');
    if (q9 === undefined) return null;
    if (contientOption(q9, 'Q9_REGULIER')) {
      return {
        besoinId: 'MEDECINES_DOUCES',
        contexte: 'regulier',
        eventuel: false,
        questionOrigine: ['Q9'],
      };
    }
    if (contientOption(q9, 'Q9_OCCASIONNEL')) {
      return {
        besoinId: 'MEDECINES_DOUCES',
        contexte: 'occasionnel',
        eventuel: false,
        questionOrigine: ['Q9'],
      };
    }
    return null;
  }
}
