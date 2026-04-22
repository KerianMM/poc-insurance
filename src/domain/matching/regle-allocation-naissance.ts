import type { ReponseMatching } from './reponse-matching';
import type { BesoinExprime } from './besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from './reponse-utils';

/**
 * Règle d'expression du Besoin ALLOCATION_NAISSANCE à partir de Q3.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'ALLOCATION_NAISSANCE'
 *  - eventuel === false
 *  - questionOrigine strictement égal à ['Q3']
 *  - contexte === 'projete'
 *
 * Retourne null si Q3 absente ou Q3 = Q3_NON.
 */
export class RegleAllocationNaissance implements RegleExpressionBesoin {
  readonly besoinId = 'ALLOCATION_NAISSANCE' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q3 = trouverReponse(reponses, 'Q3');
    if (q3 === undefined || !contientOption(q3, 'Q3_OUI')) return null;
    return {
      besoinId: 'ALLOCATION_NAISSANCE',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['Q3'],
    };
  }
}
