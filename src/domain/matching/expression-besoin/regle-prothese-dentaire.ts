import type { ReponseMatching } from '../reponse-matching';
import type { BesoinExprime } from '../besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from '../reponse-utils';

/**
 * Valeurs normalisées du contexte pour le besoin PROTHESE_DENTAIRE.
 */
export type ContexteProtheseDentaire = 'envisage' | 'incertain';

/**
 * Règle d'expression du Besoin PROTHESE_DENTAIRE à partir de DENTAIRE (CHOIX_MULTIPLE)
 * et DENTAIRE.1 (horizon temporel).
 *
 * Table de décision :
 *  - DENTAIRE ∋ DENTAIRE_PROTHESE + DENTAIRE.1 = DENTAIRE_HORIZON_12M_OUI (< 12 mois) → 'envisage', eventuel true,  origine ['DENTAIRE', 'DENTAIRE_HORIZON_12M']
 *  - DENTAIRE ∋ DENTAIRE_PROTHESE + DENTAIRE.1 = DENTAIRE_HORIZON_12M_NON ou absente  → 'envisage', eventuel false, origine ['DENTAIRE']
 *  - DENTAIRE ∋ DENTAIRE_INCERTAIN (et pas DENTAIRE_PROTHESE)         → 'incertain', eventuel false, origine ['DENTAIRE']
 *  - sinon                                           → null
 *
 * Priorité DENTAIRE_PROTHESE > DENTAIRE_INCERTAIN : le signal fort (prothèse explicite)
 * prime sur l'indécision.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'PROTHESE_DENTAIRE'
 *  - questionOrigine ∈ { ['DENTAIRE'], ['DENTAIRE', 'DENTAIRE_HORIZON_12M'] }
 *  - contexte ∈ { 'envisage', 'incertain' }
 *  - eventuel === true uniquement quand contexte === 'envisage' et DENTAIRE.1 = DENTAIRE_HORIZON_12M_OUI
 */
export class RegleProtheseDentaire implements RegleExpressionBesoin {
  readonly besoinId = 'PROTHESE_DENTAIRE' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q6 = trouverReponse(reponses, 'DENTAIRE');
    if (q6 === undefined) return null;
    if (contientOption(q6, 'DENTAIRE_PROTHESE')) {
      const q6_1 = trouverReponse(reponses, 'DENTAIRE_HORIZON_12M');
      const courtTerme = q6_1 !== undefined && contientOption(q6_1, 'DENTAIRE_HORIZON_12M_OUI');
      return {
        besoinId: 'PROTHESE_DENTAIRE',
        contexte: 'envisage',
        eventuel: courtTerme,
        questionOrigine: courtTerme ? ['DENTAIRE', 'DENTAIRE_HORIZON_12M'] : ['DENTAIRE'],
      };
    }
    if (contientOption(q6, 'DENTAIRE_INCERTAIN')) {
      return {
        besoinId: 'PROTHESE_DENTAIRE',
        contexte: 'incertain',
        eventuel: false,
        questionOrigine: ['DENTAIRE'],
      };
    }
    return null;
  }
}
