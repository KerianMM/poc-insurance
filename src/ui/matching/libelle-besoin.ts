import type { BesoinId } from '../../domain/matching/besoin';
import type { EtatCouverture } from '../../domain/matching/etat-couverture';
import type { Friction } from '../../domain/matching/friction';

const LIBELLES: Record<BesoinId, string> = {
  OPTIQUE: 'Optique',
  LENTILLES: 'Lentilles',
  CHIRURGIE_REFRACTIVE: 'Chirurgie réfractive',
  OPTIQUE_ENFANT: 'Optique enfant',
  PROTHESE_DENTAIRE: 'Prothèses dentaires',
  IMPLANT_DENTAIRE: 'Implants dentaires',
  ORTHODONTIE: 'Orthodontie',
  PARODONTOLOGIE: 'Parodontologie',
  CHAMBRE_PARTICULIERE: 'Chambre particulière',
  LIT_ACCOMPAGNANT: 'Lit accompagnant',
  DEPASSEMENTS_HONORAIRES: "Dépassements d'honoraires",
  MEDECINES_DOUCES: 'Médecines douces',
  AUDITION_CLASSE_II: 'Audition (classe II)',
  CURE_THERMALE: 'Cure thermale',
  MATERNITE: 'Maternité',
  CONTRACEPTION_HORS_SS: 'Contraception (hors Sécu)',
  ALLOCATION_NAISSANCE: 'Allocation naissance',
  POST_CANCER: 'Post-traitement oncologique',
  GRAND_APPAREILLAGE: 'Grand appareillage',
};

export function libelleBesoin(id: string): string {
  return (LIBELLES as Record<string, string>)[id] ?? id;
}

const MOTIF_PAR_ETAT: Record<EtatCouverture, string> = {
  MAL_COUVERT: 'couverture insuffisante',
  SUR_COUVERT: 'sur-couverture payée pour rien',
  PARTIELLEMENT_COUVERT: 'couverture partielle',
  ADEQUAT: 'adéquat',
};

/**
 * Compose la phrase « À accepter » affichée sur la carte d'offre. Explicite
 * *ce qu'il faut accepter* (motif + détail concret + subtilité) plutôt que
 * le seul nom du besoin.
 *
 * Forme : `{libellé} — {motif}[ : {detail}][ ({subtilite})]`.
 *
 * Priorités :
 *  - veto (quel que soit l'état) → « incompatible à court terme » (carence
 *    dépassant l'horizon, besoin à court terme non couvert…).
 *  - sinon → motif dérivé de l'état.
 */
export function formaterFriction(f: Friction): string {
  const libelle = libelleBesoin(f.besoinId);
  const motif = f.veto ? 'incompatible à court terme' : MOTIF_PAR_ETAT[f.etat];
  const phrase = `${libelle} — ${motif}`;
  const avecDetail = f.detail === '' ? phrase : `${phrase} : ${f.detail}`;
  return f.subtilite === '' ? avecDetail : `${avecDetail} (${f.subtilite})`;
}
