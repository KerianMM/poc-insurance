import type { ReponseMatching } from '../reponse-matching';
import type { BesoinExprime } from '../besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from '../reponse-utils';

/**
 * Règle d'expression du Besoin LENTILLES à partir de OPTIQUE.2.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'LENTILLES'
 *  - eventuel === false
 *  - questionOrigine strictement égal à ['OPTIQUE_LENTILLES']
 *  - contexte === 'quotidien'
 *
 * Retourne null si OPTIQUE.2 absente ou OPTIQUE.2 = OPTIQUE_LENTILLES_NON.
 */
export class RegleLentilles implements RegleExpressionBesoin {
  readonly besoinId = 'LENTILLES' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q = trouverReponse(reponses, 'OPTIQUE_LENTILLES');
    if (q === undefined || !contientOption(q, 'OPTIQUE_LENTILLES_OUI')) return null;
    return {
      besoinId: 'LENTILLES',
      contexte: 'quotidien',
      eventuel: false,
      questionOrigine: ['OPTIQUE_LENTILLES'],
    };
  }
}
