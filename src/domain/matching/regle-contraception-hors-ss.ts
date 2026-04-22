import type { ReponseMatching } from './reponse-matching';
import type { BesoinExprime } from './besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from './reponse-utils';

/**
 * Règle d'expression du Besoin CONTRACEPTION_HORS_SS à partir de Q3.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'CONTRACEPTION_HORS_SS'
 *  - eventuel === false (horizon Q3 à 2 ans, pas court-terme)
 *  - questionOrigine strictement égal à ['Q3']
 *  - contexte === 'projete'
 *
 * Retourne null si Q3 absente ou Q3 = Q3_NON. Q3 est conditionnelle
 * (couple/famille) : son absence est un cas normal et non un incident.
 */
export class RegleContraceptionHorsSS implements RegleExpressionBesoin {
  readonly besoinId = 'CONTRACEPTION_HORS_SS' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q3 = trouverReponse(reponses, 'Q3');
    if (q3 === undefined || !contientOption(q3, 'Q3_OUI')) return null;
    return {
      besoinId: 'CONTRACEPTION_HORS_SS',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['Q3'],
    };
  }
}
