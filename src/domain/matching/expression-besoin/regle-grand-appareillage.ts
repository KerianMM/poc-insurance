import type { ReponseMatching } from '../reponse-matching';
import type { BesoinExprime } from '../besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from '../reponse-utils';

/**
 * Règle d'expression du Besoin GRAND_APPAREILLAGE à partir de SITUATION.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'GRAND_APPAREILLAGE'
 *  - eventuel === true (appareillage médical lourd est un déclencheur
 *    de veto court-terme, cf. FEATURE.md)
 *  - questionOrigine strictement égal à ['SITUATION']
 *  - contexte === 'actif'
 *
 * Retourne null si SITUATION absente ou SITUATION ≠ SITUATION_APPAREILLAGE.
 */
export class RegleGrandAppareillage implements RegleExpressionBesoin {
  readonly besoinId = 'GRAND_APPAREILLAGE' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q12 = trouverReponse(reponses, 'SITUATION');
    if (q12 === undefined || !contientOption(q12, 'SITUATION_APPAREILLAGE')) return null;
    return {
      besoinId: 'GRAND_APPAREILLAGE',
      contexte: 'actif',
      eventuel: true,
      questionOrigine: ['SITUATION'],
    };
  }
}
