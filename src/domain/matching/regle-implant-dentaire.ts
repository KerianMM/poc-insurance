import type { ReponseMatching } from './reponse-matching';
import type { BesoinExprime } from './besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from './reponse-utils';

/**
 * Règle d'expression du Besoin IMPLANT_DENTAIRE à partir de Q6.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'IMPLANT_DENTAIRE'
 *  - eventuel === false
 *  - questionOrigine strictement égal à ['Q6']
 *  - contexte === 'actif'
 *
 * Retourne null si Q6 absente ou ne contient pas Q6_IMPLANT. Q6_INCERTAIN
 * ne déclenche pas cette règle : l'implant est un acte spécifique, pas un
 * "dentaire par défaut".
 */
export class RegleImplantDentaire implements RegleExpressionBesoin {
  readonly besoinId = 'IMPLANT_DENTAIRE' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q6 = trouverReponse(reponses, 'Q6');
    if (q6 === undefined || !contientOption(q6, 'Q6_IMPLANT')) return null;
    return {
      besoinId: 'IMPLANT_DENTAIRE',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['Q6'],
    };
  }
}
