import type { ReponseMatching } from './reponse-matching';
import type { BesoinExprime } from './besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from './reponse-utils';

/**
 * Règle d'expression du Besoin LENTILLES à partir de Q5.2.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'LENTILLES'
 *  - eventuel === false
 *  - questionOrigine strictement égal à ['Q5_2']
 *  - contexte === 'quotidien'
 *
 * Retourne null si Q5.2 absente ou Q5.2 = Q5_2_NON.
 */
export class RegleLentilles implements RegleExpressionBesoin {
  readonly besoinId = 'LENTILLES' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q = trouverReponse(reponses, 'Q5_2');
    if (q === undefined || !contientOption(q, 'Q5_2_OUI')) return null;
    return {
      besoinId: 'LENTILLES',
      contexte: 'quotidien',
      eventuel: false,
      questionOrigine: ['Q5_2'],
    };
  }
}
