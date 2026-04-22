import type { ReponseMatching } from './reponse-matching';
import type { BesoinExprime } from './besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from './reponse-utils';

/**
 * Règle d'expression du Besoin LIT_ACCOMPAGNANT à partir de Q7.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'LIT_ACCOMPAGNANT'
 *  - eventuel === false
 *  - questionOrigine strictement égal à ['Q7']
 *  - contexte === 'actif'
 *
 * Retourne null si Q7 absente ou Q7 ≠ Q7_CONFORT_MAX. Seul "Le confort
 * maximum (chambre + accompagnant)" déclenche le besoin d'un lit
 * accompagnant.
 */
export class RegleLitAccompagnant implements RegleExpressionBesoin {
  readonly besoinId = 'LIT_ACCOMPAGNANT' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q7 = trouverReponse(reponses, 'Q7');
    if (q7 === undefined || !contientOption(q7, 'Q7_CONFORT_MAX')) return null;
    return {
      besoinId: 'LIT_ACCOMPAGNANT',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['Q7'],
    };
  }
}
