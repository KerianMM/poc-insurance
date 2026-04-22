import type { ReponseMatching } from './reponse-matching';
import type { BesoinExprime } from './besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from './reponse-utils';

/**
 * Valeurs normalisées du contexte pour le besoin PROTHESE_DENTAIRE.
 */
export type ContexteProtheseDentaire = 'envisage' | 'incertain';

/**
 * Règle d'expression du Besoin PROTHESE_DENTAIRE à partir de Q6 (CHOIX_MULTIPLE)
 * et Q6.1 (horizon temporel).
 *
 * Table de décision :
 *  - Q6 ∋ Q6_PROTHESE + Q6.1 = Q6_1_OUI (< 12 mois) → 'envisage', eventuel true,  origine ['Q6', 'Q6_1']
 *  - Q6 ∋ Q6_PROTHESE + Q6.1 = Q6_1_NON ou absente  → 'envisage', eventuel false, origine ['Q6']
 *  - Q6 ∋ Q6_INCERTAIN (et pas Q6_PROTHESE)         → 'incertain', eventuel false, origine ['Q6']
 *  - sinon                                           → null
 *
 * Priorité Q6_PROTHESE > Q6_INCERTAIN : le signal fort (prothèse explicite)
 * prime sur l'indécision.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'PROTHESE_DENTAIRE'
 *  - questionOrigine ∈ { ['Q6'], ['Q6', 'Q6_1'] }
 *  - contexte ∈ { 'envisage', 'incertain' }
 *  - eventuel === true uniquement quand contexte === 'envisage' et Q6.1 = Q6_1_OUI
 */
export class RegleProtheseDentaire implements RegleExpressionBesoin {
  readonly besoinId = 'PROTHESE_DENTAIRE' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q6 = trouverReponse(reponses, 'Q6');
    if (q6 === undefined) return null;
    if (contientOption(q6, 'Q6_PROTHESE')) {
      const q6_1 = trouverReponse(reponses, 'Q6_1');
      const courtTerme = q6_1 !== undefined && contientOption(q6_1, 'Q6_1_OUI');
      return {
        besoinId: 'PROTHESE_DENTAIRE',
        contexte: 'envisage',
        eventuel: courtTerme,
        questionOrigine: courtTerme ? ['Q6', 'Q6_1'] : ['Q6'],
      };
    }
    if (contientOption(q6, 'Q6_INCERTAIN')) {
      return {
        besoinId: 'PROTHESE_DENTAIRE',
        contexte: 'incertain',
        eventuel: false,
        questionOrigine: ['Q6'],
      };
    }
    return null;
  }
}
