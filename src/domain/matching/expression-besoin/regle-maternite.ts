import type { ReponseMatching } from '../reponse-matching';
import type { BesoinExprime } from '../besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from '../reponse-utils';

/**
 * Valeurs normalisées du contexte pour le besoin MATERNITE.
 * Interne à la règle — n'élargit pas le type de façade BesoinExprime.
 */
export type ContexteMaternite = 'projete' | 'en_cours';

/**
 * Règle d'expression du Besoin MATERNITE à partir des réponses PROJET_ENFANT et SITUATION.
 *
 * Table de décision (priorité SITUATION > PROJET_ENFANT) :
 *  - SITUATION = SITUATION_GROSSESSE  → contexte 'en_cours', eventuel true, origine ['SITUATION']
 *  - PROJET_ENFANT = PROJET_ENFANT_OUI (et SITUATION ≠ grossesse) → contexte 'projete', eventuel false, origine ['PROJET_ENFANT']
 *  - sinon                → null
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'MATERNITE'
 *  - questionOrigine ∈ { ['PROJET_ENFANT'], ['SITUATION'] } (jamais combiné : on ne trace
 *    que le déclencheur direct pour éviter le bruit)
 *  - contexte ∈ { 'projete', 'en_cours' } (cf. ContexteMaternite)
 *  - eventuel === true  ssi  contexte === 'en_cours' (biconditionnelle stricte :
 *    seule la grossesse en cours est un court-terme déclencheur de veto)
 *
 * Retourne null :
 *  - si SITUATION n'est pas SITUATION_GROSSESSE (ou absente) ET PROJET_ENFANT n'est pas PROJET_ENFANT_OUI (ou
 *    absente). PROJET_ENFANT absente est un cas normal : la question est conditionnelle
 *    (affichée seulement si FOYER ∈ couple/famille).
 */
export class RegleMaternite implements RegleExpressionBesoin {
  readonly besoinId = 'MATERNITE' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q12 = trouverReponse(reponses, 'SITUATION');
    if (q12 !== undefined && contientOption(q12, 'SITUATION_GROSSESSE')) {
      return {
        besoinId: 'MATERNITE',
        contexte: 'en_cours',
        eventuel: true,
        questionOrigine: ['SITUATION'],
      };
    }

    const q3 = trouverReponse(reponses, 'PROJET_ENFANT');
    if (q3 !== undefined && contientOption(q3, 'PROJET_ENFANT_OUI')) {
      return {
        besoinId: 'MATERNITE',
        contexte: 'projete',
        eventuel: false,
        questionOrigine: ['PROJET_ENFANT'],
      };
    }

    return null;
  }
}
