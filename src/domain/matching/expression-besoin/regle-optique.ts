import type { ReponseMatching } from '../reponse-matching';
import type { BesoinExprime } from '../besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from '../reponse-utils';

/**
 * Valeurs normalisées du contexte pour le besoin OPTIQUE.
 * Interne à la règle — n'élargit pas le type de façade BesoinExprime.
 */
export type ContexteOptique = 'simples' | 'complexes';

/**
 * Règle d'expression du Besoin OPTIQUE à partir des réponses OPTIQUE et OPTIQUE.1.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'OPTIQUE'
 *  - eventuel === false (OPTIQUE n'est jamais déclencheur de veto)
 *  - questionOrigine strictement égal à ['OPTIQUE', 'OPTIQUE_COMPLEXE']
 *  - contexte ∈ { 'simples', 'complexes' } (cf. ContexteOptique)
 *
 * Retourne null :
 *  - si OPTIQUE absente des réponses (question non encore posée)
 *  - si OPTIQUE = OPTIQUE_NON (pas de port de lunettes ou lentilles)
 *  - si OPTIQUE = OPTIQUE_OUI mais OPTIQUE.1 absente (profil incomplet : on n'exprime pas
 *    le besoin sans la nuance simples/complexes)
 */
export class RegleOptique implements RegleExpressionBesoin {
  readonly besoinId = 'OPTIQUE' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q5 = trouverReponse(reponses, 'OPTIQUE');
    if (q5 === undefined) return null;
    if (!contientOption(q5, 'OPTIQUE_OUI')) return null;

    const q5_1 = trouverReponse(reponses, 'OPTIQUE_COMPLEXE');
    if (q5_1 === undefined) return null;

    const contexte: ContexteOptique = contientOption(q5_1, 'OPTIQUE_COMPLEXE_OUI')
      ? 'complexes'
      : 'simples';

    return {
      besoinId: 'OPTIQUE',
      contexte,
      eventuel: false,
      questionOrigine: ['OPTIQUE', 'OPTIQUE_COMPLEXE'],
    };
  }
}
