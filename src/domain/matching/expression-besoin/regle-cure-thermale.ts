import type { ReponseMatching } from '../reponse-matching';
import type { BesoinExprime } from '../besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from '../reponse-utils';

/**
 * Règle d'expression du Besoin CURE_THERMALE à partir de CURE_THERMALE.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'CURE_THERMALE'
 *  - eventuel === false
 *  - questionOrigine strictement égal à ['CURE_THERMALE']
 *  - contexte === 'envisagee'
 *
 * Retourne null si CURE_THERMALE absente (question conditionnelle 50 ans et +) ou
 * CURE_THERMALE = CURE_THERMALE_NON.
 */
export class RegleCureThermale implements RegleExpressionBesoin {
  readonly besoinId = 'CURE_THERMALE' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q11 = trouverReponse(reponses, 'CURE_THERMALE');
    if (q11 === undefined || !contientOption(q11, 'CURE_THERMALE_OUI')) return null;
    return {
      besoinId: 'CURE_THERMALE',
      contexte: 'envisagee',
      eventuel: false,
      questionOrigine: ['CURE_THERMALE'],
    };
  }
}
