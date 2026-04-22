import type { ReponseMatching } from './reponse-matching';
import type { BesoinExprime } from './besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from './reponse-utils';

/**
 * Règle d'expression du Besoin AUDITION_CLASSE_II à partir de Q10.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'AUDITION_CLASSE_II'
 *  - eventuel === false
 *  - questionOrigine strictement égal à ['Q10']
 *  - contexte === 'actif'
 *
 * Retourne null si Q10 absente (question conditionnelle 50 ans et +) ou
 * Q10 = Q10_NON.
 */
export class RegleAuditionClasseII implements RegleExpressionBesoin {
  readonly besoinId = 'AUDITION_CLASSE_II' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q10 = trouverReponse(reponses, 'Q10');
    if (q10 === undefined || !contientOption(q10, 'Q10_OUI')) return null;
    return {
      besoinId: 'AUDITION_CLASSE_II',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['Q10'],
    };
  }
}
