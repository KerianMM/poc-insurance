import type { ReponseMatching } from './reponse-matching';
import type { BesoinExprime } from './besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from './reponse-utils';

/**
 * Règle d'expression du Besoin CURE_THERMALE à partir de Q11.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'CURE_THERMALE'
 *  - eventuel === false
 *  - questionOrigine strictement égal à ['Q11']
 *  - contexte === 'envisagee'
 *
 * Retourne null si Q11 absente (question conditionnelle 50 ans et +) ou
 * Q11 = Q11_NON.
 */
export class RegleCureThermale implements RegleExpressionBesoin {
  readonly besoinId = 'CURE_THERMALE' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q11 = trouverReponse(reponses, 'Q11');
    if (q11 === undefined || !contientOption(q11, 'Q11_OUI')) return null;
    return {
      besoinId: 'CURE_THERMALE',
      contexte: 'envisagee',
      eventuel: false,
      questionOrigine: ['Q11'],
    };
  }
}
