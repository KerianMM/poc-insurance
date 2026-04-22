import type { ReponseMatching } from './reponse-matching';
import type { BesoinExprime } from './besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from './reponse-utils';

/**
 * Valeurs normalisées du contexte pour le besoin OPTIQUE.
 * Interne à la règle — n'élargit pas le type de façade BesoinExprime.
 */
export type ContexteOptique = 'simples' | 'complexes';

/**
 * Règle d'expression du Besoin OPTIQUE à partir des réponses Q5 et Q5.1.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'OPTIQUE'
 *  - eventuel === false (OPTIQUE n'est jamais déclencheur de veto)
 *  - questionOrigine strictement égal à ['Q5', 'Q5_1']
 *  - contexte ∈ { 'simples', 'complexes' } (cf. ContexteOptique)
 *
 * Retourne null :
 *  - si Q5 absente des réponses (question non encore posée)
 *  - si Q5 = Q5_NON (pas de port de lunettes ou lentilles)
 *  - si Q5 = Q5_OUI mais Q5.1 absente (profil incomplet : on n'exprime pas
 *    le besoin sans la nuance simples/complexes)
 */
export class RegleOptique implements RegleExpressionBesoin {
  readonly besoinId = 'OPTIQUE' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q5 = trouverReponse(reponses, 'Q5');
    if (q5 === undefined) return null;
    if (!contientOption(q5, 'Q5_OUI')) return null;

    const q5_1 = trouverReponse(reponses, 'Q5_1');
    if (q5_1 === undefined) return null;

    const contexte: ContexteOptique = contientOption(q5_1, 'Q5_1_OUI')
      ? 'complexes'
      : 'simples';

    return {
      besoinId: 'OPTIQUE',
      contexte,
      eventuel: false,
      questionOrigine: ['Q5', 'Q5_1'],
    };
  }
}
