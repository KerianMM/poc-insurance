import type { ReponseMatching } from '../reponse-matching';
import type { BesoinExprime } from '../besoin-exprime';
import type { RegleExpressionBesoin } from './regle-expression-besoin';
import { contientOption, trouverReponse } from '../reponse-utils';

/**
 * Valeurs normalisées du contexte pour le besoin CHAMBRE_PARTICULIERE.
 */
export type ContexteChambre = 'seule' | 'confort_max';

/**
 * Règle d'expression du Besoin CHAMBRE_PARTICULIERE à partir de HOSPITALISATION.
 *
 * Table de décision :
 *  - HOSPITALISATION = HOSPITALISATION_CHAMBRE_SEULE → 'seule'
 *  - HOSPITALISATION = HOSPITALISATION_CONFORT_MAX   → 'confort_max'
 *  - sinon (HOSPITALISATION_ESSENTIEL ou absente) → null
 *
 * Invariants de sortie (quand non-null) :
 *  - besoinId === 'CHAMBRE_PARTICULIERE'
 *  - eventuel === false
 *  - questionOrigine strictement égal à ['HOSPITALISATION']
 *  - contexte ∈ { 'seule', 'confort_max' }
 */
export class RegleChambreParticuliere implements RegleExpressionBesoin {
  readonly besoinId = 'CHAMBRE_PARTICULIERE' as const;

  appliquer(reponses: readonly ReponseMatching[]): BesoinExprime | null {
    const q7 = trouverReponse(reponses, 'HOSPITALISATION');
    if (q7 === undefined) return null;
    if (contientOption(q7, 'HOSPITALISATION_CONFORT_MAX')) {
      return {
        besoinId: 'CHAMBRE_PARTICULIERE',
        contexte: 'confort_max',
        eventuel: false,
        questionOrigine: ['HOSPITALISATION'],
      };
    }
    if (contientOption(q7, 'HOSPITALISATION_CHAMBRE_SEULE')) {
      return {
        besoinId: 'CHAMBRE_PARTICULIERE',
        contexte: 'seule',
        eventuel: false,
        questionOrigine: ['HOSPITALISATION'],
      };
    }
    return null;
  }
}
