import type { ReponseMatching } from './reponse-matching';
import type { BesoinExprime } from './besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from './reponse-utils';

/**
 * Valeurs normalisées du contexte pour le besoin ORTHODONTIE.
 */
export type ContexteOrthodontie = 'enfant' | 'adulte' | 'mixte';

/**
 * Règle d'expression du Besoin ORTHODONTIE à partir de Q4 et Q6.
 *
 * Table de décision :
 *  - Q4 = Q4_OUI (enfants < 16 ans) + Q6 ∋ Q6_ORTHODONTIE → 'mixte',  origine ['Q4', 'Q6']
 *  - Q4 = Q4_OUI seul                                     → 'enfant', origine ['Q4']
 *  - Q6 ∋ Q6_ORTHODONTIE seul                             → 'adulte', origine ['Q6']
 *  - sinon                                                → null
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'ORTHODONTIE'
 *  - eventuel === false
 *  - questionOrigine ∈ { ['Q4'], ['Q6'], ['Q4', 'Q6'] }
 *  - contexte ∈ { 'enfant', 'adulte', 'mixte' }
 */
export class RegleOrthodontie implements RegleExpressionBesoin {
  readonly besoinId = 'ORTHODONTIE' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q4 = trouverReponse(reponses, 'Q4');
    const q6 = trouverReponse(reponses, 'Q6');
    const enfant = q4 !== undefined && contientOption(q4, 'Q4_OUI');
    const adulte = q6 !== undefined && contientOption(q6, 'Q6_ORTHODONTIE');

    if (enfant && adulte) {
      return {
        besoinId: 'ORTHODONTIE',
        contexte: 'mixte',
        eventuel: false,
        questionOrigine: ['Q4', 'Q6'],
      };
    }
    if (enfant) {
      return {
        besoinId: 'ORTHODONTIE',
        contexte: 'enfant',
        eventuel: false,
        questionOrigine: ['Q4'],
      };
    }
    if (adulte) {
      return {
        besoinId: 'ORTHODONTIE',
        contexte: 'adulte',
        eventuel: false,
        questionOrigine: ['Q6'],
      };
    }
    return null;
  }
}
