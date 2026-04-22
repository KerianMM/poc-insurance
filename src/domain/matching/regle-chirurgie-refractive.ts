import type { ReponseMatching } from './reponse-matching';
import type { BesoinExprime } from './besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from './reponse-utils';

/**
 * Règle d'expression du Besoin CHIRURGIE_REFRACTIVE à partir de Q5.3.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'CHIRURGIE_REFRACTIVE'
 *  - eventuel === false
 *  - questionOrigine strictement égal à ['Q5_3']
 *  - contexte === 'envisagee'
 *
 * Retourne null si Q5.3 absente ou Q5.3 = Q5_3_NON.
 */
export class RegleChirurgieRefractive implements RegleExpressionBesoin {
  readonly besoinId = 'CHIRURGIE_REFRACTIVE' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q = trouverReponse(reponses, 'Q5_3');
    if (q === undefined || !contientOption(q, 'Q5_3_OUI')) return null;
    return {
      besoinId: 'CHIRURGIE_REFRACTIVE',
      contexte: 'envisagee',
      eventuel: false,
      questionOrigine: ['Q5_3'],
    };
  }
}
