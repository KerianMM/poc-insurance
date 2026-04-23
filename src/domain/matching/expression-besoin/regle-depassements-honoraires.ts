import type { ReponseMatching } from '../reponse-matching';
import type { BesoinExprime } from '../besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from '../reponse-utils';

/**
 * Règle d'expression du Besoin DEPASSEMENTS_HONORAIRES à partir de SPECIALISTES.
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'DEPASSEMENTS_HONORAIRES'
 *  - eventuel === false
 *  - questionOrigine strictement égal à ['SPECIALISTES']
 *  - contexte === 'regulier'
 *
 * Retourne null si SPECIALISTES absente ou SPECIALISTES ≠ SPECIALISTES_REGULIEREMENT. Seule la
 * consultation régulière de spécialistes active la couverture des
 * dépassements ; "parfois" et "jamais" restent dans le socle.
 */
export class RegleDepassementsHonoraires implements RegleExpressionBesoin {
  readonly besoinId = 'DEPASSEMENTS_HONORAIRES' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q8 = trouverReponse(reponses, 'SPECIALISTES');
    if (q8 === undefined || !contientOption(q8, 'SPECIALISTES_REGULIEREMENT')) return null;
    return {
      besoinId: 'DEPASSEMENTS_HONORAIRES',
      contexte: 'regulier',
      eventuel: false,
      questionOrigine: ['SPECIALISTES'],
    };
  }
}
