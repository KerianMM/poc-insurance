import type { EtatCouverture, Scenario } from './enums';
import type { Composant } from './offre';
import type { BesoinExprime } from './profil';

/**
 * Snapshot figé au moment du matching : le catalogue peut évoluer sans
 * altérer les recommandations passées.
 */
export interface EvaluationBesoin {
  id: string;
  besoinExprime: BesoinExprime;
  etat: EtatCouverture;
  detail: string;
  subtilite: string;
  veto: boolean;
}

export interface OffreRecommandee {
  id: string;
  rang: number;
  angle: string;
  pointsForts: string[];
  friction: string;
  socle: string;
  /** Composants sélectionnés (BASE + RENFORT) pour cette offre recommandée. */
  composants: Composant[];
  evaluations: EvaluationBesoin[];
}

export interface Recommandation {
  id: string;
  scenario: Scenario;
  dateCreation: Date;
  /** 1 à 2 offres recommandées selon le scénario. */
  offres: OffreRecommandee[];
}