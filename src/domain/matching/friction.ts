import type { BesoinId } from './besoin';
import type { EtatCouverture } from './etat-couverture';

/**
 * Matériau narratif « À accepter » — la limite d'une offre pour le profil.
 * Exposée à l'UI qui compose la phrase lisible (libelle-besoin.formaterFriction).
 *
 * Invariants :
 *  - besoinId : clé métier du besoin en friction
 *  - etat : état d'évaluation qui a motivé la friction
 *  - subtilite : subtilité distinctive de l'évaluation (carence, bonus
 *    fidélité, devis…) ; '' si aucune
 *  - detail : narration concrète (montants, plafonds) ; '' si aucune
 *  - veto : true si l'évaluation est en veto (scénario ATYPIQUE peut
 *    sélectionner un ADEQUAT + veto, cas « incompatible à court terme »)
 */
export interface Friction {
  besoinId: BesoinId;
  etat: EtatCouverture;
  subtilite: string;
  detail: string;
  veto: boolean;
}
