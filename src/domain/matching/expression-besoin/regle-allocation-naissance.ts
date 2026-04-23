import type { ReponseMatching } from '../reponse-matching';
import type { BesoinExprime } from '../besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from '../reponse-utils';

/**
 * Règle d'expression du Besoin ALLOCATION_NAISSANCE à partir de PROJET_ENFANT.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'ALLOCATION_NAISSANCE'
 *  - eventuel === false
 *  - questionOrigine strictement égal à ['PROJET_ENFANT']
 *  - contexte === 'projete'
 *
 * Retourne null si PROJET_ENFANT absente ou PROJET_ENFANT = PROJET_ENFANT_NON.
 */
export class RegleAllocationNaissance implements RegleExpressionBesoin {
  readonly besoinId = 'ALLOCATION_NAISSANCE' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q3 = trouverReponse(reponses, 'PROJET_ENFANT');
    if (q3 === undefined || !contientOption(q3, 'PROJET_ENFANT_OUI')) return null;
    return {
      besoinId: 'ALLOCATION_NAISSANCE',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['PROJET_ENFANT'],
    };
  }
}
