import type { AxePreference, TypeComposant } from './enums';

export interface Besoin {
  id: string;
  nom: string;
  categorie: string;
}

/**
 * Fait brut du catalogue. L'état de couverture n'est PAS précalculé — il est
 * évalué par le métier au moment du matching.
 *
 * `besoin` absent = garantie socle (pharmacie, biologie, transport…) non
 * interrogée par le questionnaire.
 *
 * Plusieurs Garantie peuvent coexister sur un même (Composant, Besoin) quand
 * le poste se décline par sous-cas (OPTAM / non OPTAM, 1ère année / années
 * suivantes, honoraires + chambre + allocation pour la maternité…).
 */
export interface Garantie {
  id: string;
  unite: string;
  montant: string;
  conditions: string;
  subtilite: string;
  besoin?: Besoin;
}

/**
 * Trait structurel pondéré par PRIORITES. Référencée soit par une Offre (traits
 * globaux : modulabilité, bonus fidélité), soit par un Composant (traits
 * spécifiques : carence d'un renfort).
 */
export interface CaracteristiqueStructurelle {
  id: string;
  axe: AxePreference;
  cle: string;
  valeur: string;
}

export interface Composant {
  id: string;
  nom: string;
  type: TypeComposant;
  garanties: Garantie[];
  caracteristiques: CaracteristiqueStructurelle[];
}

export interface Offre {
  id: string;
  nom: string;
  assureur: string;
  composants: Composant[];
  caracteristiques: CaracteristiqueStructurelle[];
}