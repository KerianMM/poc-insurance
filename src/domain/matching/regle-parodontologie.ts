import type { ReponseMatching } from './reponse-matching';
import type { BesoinExprime } from './besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from './reponse-utils';

/**
 * Règle d'expression du Besoin PARODONTOLOGIE à partir de Q6.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'PARODONTOLOGIE'
 *  - eventuel === false
 *  - questionOrigine strictement égal à ['Q6']
 *  - contexte === 'actif'
 *
 * Retourne null si Q6 absente ou ne contient pas Q6_PARODONTOLOGIE.
 */
export class RegleParodontologie implements RegleExpressionBesoin {
  readonly besoinId = 'PARODONTOLOGIE' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q6 = trouverReponse(reponses, 'Q6');
    if (q6 === undefined || !contientOption(q6, 'Q6_PARODONTOLOGIE')) return null;
    return {
      besoinId: 'PARODONTOLOGIE',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['Q6'],
    };
  }
}
