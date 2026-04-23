import type { ReponseMatching } from '../reponse-matching';
import type { BesoinExprime } from '../besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from '../reponse-utils';

/**
 * Règle d'expression du Besoin CHIRURGIE_REFRACTIVE à partir de OPTIQUE.3.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'CHIRURGIE_REFRACTIVE'
 *  - eventuel === false
 *  - questionOrigine strictement égal à ['OPTIQUE_CHIRURGIE']
 *  - contexte === 'envisagee'
 *
 * Retourne null si OPTIQUE.3 absente ou OPTIQUE.3 = OPTIQUE_CHIRURGIE_NON.
 */
export class RegleChirurgieRefractive implements RegleExpressionBesoin {
  readonly besoinId = 'CHIRURGIE_REFRACTIVE' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q = trouverReponse(reponses, 'OPTIQUE_CHIRURGIE');
    if (q === undefined || !contientOption(q, 'OPTIQUE_CHIRURGIE_OUI')) return null;
    return {
      besoinId: 'CHIRURGIE_REFRACTIVE',
      contexte: 'envisagee',
      eventuel: false,
      questionOrigine: ['OPTIQUE_CHIRURGIE'],
    };
  }
}
