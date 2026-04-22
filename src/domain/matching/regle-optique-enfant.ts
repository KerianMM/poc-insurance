import type { ReponseMatching } from './reponse-matching';
import type { BesoinExprime } from './besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from './reponse-utils';

/**
 * Règle d'expression du Besoin OPTIQUE_ENFANT à partir de Q4.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'OPTIQUE_ENFANT'
 *  - eventuel === false
 *  - questionOrigine strictement égal à ['Q4']
 *  - contexte === 'actif'
 *
 * Retourne null si Q4 absente ou Q4 = Q4_NON.
 */
export class RegleOptiqueEnfant implements RegleExpressionBesoin {
  readonly besoinId = 'OPTIQUE_ENFANT' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q4 = trouverReponse(reponses, 'Q4');
    if (q4 === undefined || !contientOption(q4, 'Q4_OUI')) return null;
    return {
      besoinId: 'OPTIQUE_ENFANT',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['Q4'],
    };
  }
}
