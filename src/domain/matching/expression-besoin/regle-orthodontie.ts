import type { ReponseMatching } from '../reponse-matching';
import type { BesoinExprime } from '../besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from '../reponse-utils';

/**
 * Valeurs normalisées du contexte pour le besoin ORTHODONTIE.
 */
export type ContexteOrthodontie = 'enfant' | 'adulte' | 'mixte';

/**
 * Règle d'expression du Besoin ORTHODONTIE à partir de ENFANT_MINEUR et DENTAIRE.
 *
 * Table de décision :
 *  - ENFANT_MINEUR = ENFANT_MINEUR_OUI (enfants < 16 ans) + DENTAIRE ∋ DENTAIRE_ORTHODONTIE → 'mixte',  origine ['ENFANT_MINEUR', 'DENTAIRE']
 *  - ENFANT_MINEUR = ENFANT_MINEUR_OUI seul                                     → 'enfant', origine ['ENFANT_MINEUR']
 *  - DENTAIRE ∋ DENTAIRE_ORTHODONTIE seul                             → 'adulte', origine ['DENTAIRE']
 *  - sinon                                                → null
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'ORTHODONTIE'
 *  - eventuel === false
 *  - questionOrigine ∈ { ['ENFANT_MINEUR'], ['DENTAIRE'], ['ENFANT_MINEUR', 'DENTAIRE'] }
 *  - contexte ∈ { 'enfant', 'adulte', 'mixte' }
 */
export class RegleOrthodontie implements RegleExpressionBesoin {
  readonly besoinId = 'ORTHODONTIE' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q4 = trouverReponse(reponses, 'ENFANT_MINEUR');
    const q6 = trouverReponse(reponses, 'DENTAIRE');
    const enfant = q4 !== undefined && contientOption(q4, 'ENFANT_MINEUR_OUI');
    const adulte = q6 !== undefined && contientOption(q6, 'DENTAIRE_ORTHODONTIE');

    if (enfant && adulte) {
      return {
        besoinId: 'ORTHODONTIE',
        contexte: 'mixte',
        eventuel: false,
        questionOrigine: ['ENFANT_MINEUR', 'DENTAIRE'],
      };
    }
    if (enfant) {
      return {
        besoinId: 'ORTHODONTIE',
        contexte: 'enfant',
        eventuel: false,
        questionOrigine: ['ENFANT_MINEUR'],
      };
    }
    if (adulte) {
      return {
        besoinId: 'ORTHODONTIE',
        contexte: 'adulte',
        eventuel: false,
        questionOrigine: ['DENTAIRE'],
      };
    }
    return null;
  }
}
