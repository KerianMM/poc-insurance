import type { BesoinId } from '../../domain/matching/besoin';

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

/**
 * Remplace les BesoinId en majuscules dans une chaîne composite (ex.
 * socle "OPTIQUE, IMPLANT_DENTAIRE · garanties socle") par leurs
 * libellés humains. Les séparateurs et textes en minuscules sont
 * laissés intacts.
 */
export function humaniser(chaine: string): string {
  return chaine.replace(/[A-Z_]+/g, (match) => libelleBesoin(match));
}
