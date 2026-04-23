import type { ReponseMatching } from '../reponse-matching';
import type { BesoinExprime } from '../besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from '../reponse-utils';

/**
 * Règle d'expression du Besoin OPTIQUE_ENFANT à partir de ENFANT_MINEUR.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'OPTIQUE_ENFANT'
 *  - eventuel === false
 *  - questionOrigine strictement égal à ['ENFANT_MINEUR']
 *  - contexte === 'actif'
 *
 * Retourne null si ENFANT_MINEUR absente ou ENFANT_MINEUR = ENFANT_MINEUR_NON.
 */
export class RegleOptiqueEnfant implements RegleExpressionBesoin {
  readonly besoinId = 'OPTIQUE_ENFANT' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q4 = trouverReponse(reponses, 'ENFANT_MINEUR');
    if (q4 === undefined || !contientOption(q4, 'ENFANT_MINEUR_OUI')) return null;
    return {
      besoinId: 'OPTIQUE_ENFANT',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['ENFANT_MINEUR'],
    };
  }
}
