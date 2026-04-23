import type { ReponseMatching } from '../reponse-matching';
import type { BesoinExprime } from '../besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from '../reponse-utils';

/**
 * Règle d'expression du Besoin AUDITION_CLASSE_II à partir de AUDITIF.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'AUDITION_CLASSE_II'
 *  - eventuel === false
 *  - questionOrigine strictement égal à ['AUDITIF']
 *  - contexte === 'actif'
 *
 * Retourne null si AUDITIF absente (question conditionnelle 50 ans et +) ou
 * AUDITIF = AUDITIF_NON.
 */
export class RegleAuditionClasseII implements RegleExpressionBesoin {
  readonly besoinId = 'AUDITION_CLASSE_II' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q10 = trouverReponse(reponses, 'AUDITIF');
    if (q10 === undefined || !contientOption(q10, 'AUDITIF_OUI')) return null;
    return {
      besoinId: 'AUDITION_CLASSE_II',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['AUDITIF'],
    };
  }
}
