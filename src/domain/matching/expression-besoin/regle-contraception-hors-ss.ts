import type { ReponseMatching } from '../reponse-matching';
import type { BesoinExprime } from '../besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from '../reponse-utils';

/**
 * Règle d'expression du Besoin CONTRACEPTION_HORS_SS à partir de PROJET_ENFANT.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'CONTRACEPTION_HORS_SS'
 *  - eventuel === false (horizon PROJET_ENFANT à 2 ans, pas court-terme)
 *  - questionOrigine strictement égal à ['PROJET_ENFANT']
 *  - contexte === 'projete'
 *
 * Retourne null si PROJET_ENFANT absente ou PROJET_ENFANT = PROJET_ENFANT_NON. PROJET_ENFANT est conditionnelle
 * (couple/famille) : son absence est un cas normal et non un incident.
 */
export class RegleContraceptionHorsSS implements RegleExpressionBesoin {
  readonly besoinId = 'CONTRACEPTION_HORS_SS' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q3 = trouverReponse(reponses, 'PROJET_ENFANT');
    if (q3 === undefined || !contientOption(q3, 'PROJET_ENFANT_OUI')) return null;
    return {
      besoinId: 'CONTRACEPTION_HORS_SS',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['PROJET_ENFANT'],
    };
  }
}
