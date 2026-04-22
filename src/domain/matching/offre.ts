import type { AxePreference } from './axe-preference';
import type { BesoinId } from './besoin';
import type { CaracteristiqueStructurelle } from './caracteristique-structurelle';

/**
 * Types domain minimaux pour l'évaluation. Miroir simplifié des entités
 * infrastructure (sans `id` ni références Besoin — seulement le `besoinId`
 * littéral). L'adaptateur infrastructure est chargé de projeter ses
 * entités persistées vers ces types au moment du matching.
 */

export interface Garantie {
  unite: string;
  montant: string;
  conditions: string;
  subtilite: string;
  /** Absent = garantie socle non rattachée à un besoin du questionnaire. */
  besoinId?: BesoinId;
}

export interface Composant {
  nom: string;
  type: 'BASE' | 'RENFORT';
  garanties: readonly Garantie[];
}

/**
 * Offre du contexte matching. `caracteristiques` consolide au niveau Offre
 * les traits structurels portés côté infra à la fois par l'Offre et par
 * ses Composants (cf. CONCEPTION.md). Le matching n'a pas besoin de
 * distinguer leur provenance pour scorer.
 *
 * `id` porte la clé stable de l'Offre (CONCEPTION.md §30) — utilisée par
 * les adaptateurs infra pour relier une Offre domaine à sa version
 * storage sans re-lookup par `(nom, assureur)`.
 */
export interface Offre {
  id: string;
  nom: string;
  assureur: string;
  composants: readonly Composant[];
  caracteristiques: readonly CaracteristiqueStructurelle[];
  /**
   * Angle de positionnement pré-écrit par axe PRIORITES. La règle narrative
   * choisit celui correspondant à l'axe dominant de l'utilisateur. Chaînes
   * vides tolérées en vague 2 tant que les seeds ne sont pas enrichis.
   */
  anglesParAxe: Readonly<Record<AxePreference, string>>;
}
