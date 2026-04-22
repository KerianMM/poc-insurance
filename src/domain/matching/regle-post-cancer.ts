import type { ReponseMatching } from './reponse-matching';
import type { BesoinExprime } from './besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from './reponse-utils';

/**
 * Règle d'expression du Besoin POST_CANCER à partir de Q12.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'POST_CANCER'
 *  - eventuel === true (traitement oncologique récent/en cours est
 *    un déclencheur de veto, cf. FEATURE.md § mécanique en trois temps)
 *  - questionOrigine strictement égal à ['Q12']
 *  - contexte === 'actif'
 *
 * Retourne null si Q12 absente ou Q12 ≠ Q12_ONCOLOGIE.
 */
export class ReglePostCancer implements RegleExpressionBesoin {
  readonly besoinId = 'POST_CANCER' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q12 = trouverReponse(reponses, 'Q12');
    if (q12 === undefined || !contientOption(q12, 'Q12_ONCOLOGIE')) return null;
    return {
      besoinId: 'POST_CANCER',
      contexte: 'actif',
      eventuel: true,
      questionOrigine: ['Q12'],
    };
  }
}
