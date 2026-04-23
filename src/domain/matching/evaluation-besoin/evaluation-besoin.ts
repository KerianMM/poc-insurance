import type { BesoinId } from '../besoin';
import type { EtatCouverture } from '../etat-couverture';

/**
 * Snapshot d'évaluation d'un BesoinExprime face à une Offre — produit par
 * la couche Matching (Temps 1 de la mécanique en trois temps, cf. FEATURE.md).
 *
 * Invariants :
 *  - besoinId : la clé métier du besoin évalué (traçable au BesoinExprime source)
 *  - etat : l'état de couverture selon la règle d'évaluation
 *  - detail : narration exploitable par l'écran matching (montants, plafonds)
 *  - subtilite : subtilité distinctive (carence, bonus fidélité, devis…) —
 *    chaîne vide si aucune
 *  - veto : true ssi le BesoinExprime était eventuel et que l'offre ne
 *    couvre pas ce besoin à court terme (MAL_COUVERT, ou carence applicable
 *    quand l'horizon est < délai de carence)
 */
export interface EvaluationBesoin {
  besoinId: BesoinId;
  etat: EtatCouverture;
  detail: string;
  subtilite: string;
  veto: boolean;
}
