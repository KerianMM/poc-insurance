import type { BesoinId } from './besoin';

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

export interface Offre {
  nom: string;
  assureur: string;
  composants: readonly Composant[];
}
