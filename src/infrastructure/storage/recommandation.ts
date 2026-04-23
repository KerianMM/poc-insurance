import type { EtatCouverture, Scenario } from './enums';
import type { CleBesoin } from './catalogue-besoins';
import type { Offre } from './offre';

/**
 * Snapshot figé au moment du matching : le catalogue peut évoluer sans
 * altérer les recommandations passées.
 *
 * Auto-suffisant : `besoinId` est la CleBesoin (pas de référence vers un
 * BesoinExprime infra, qui n'est pas peuplé par le pipeline POC).
 */
export interface EvaluationBesoin {
  id: string;
  besoinId: CleBesoin;
  etat: EtatCouverture;
  detail: string;
  subtilite: string;
  veto: boolean;
}

export interface Friction {
  besoinId: CleBesoin;
  etat: EtatCouverture;
  subtilite: string;
  detail: string;
  veto: boolean;
}

export interface OffreRecommandee {
  id: string;
  rang: number;
  angle: string;
  pointsForts: string[];
  friction: Friction | null;
  /**
   * L'Offre recommandée (configuration souscriptible complète).
   * Pointe par référence vers l'entrée du catalogue : l'exigence de
   * "snapshot figé" (CONCEPTION.md §190) est portée par l'invariant
   * métier "le catalogue n'est pas muté en cours de vie applicative".
   */
  offre: Offre;
  evaluations: EvaluationBesoin[];
}

export interface Recommandation {
  id: string;
  scenario: Scenario;
  dateCreation: Date;
  /** 1 à 2 offres recommandées selon le scénario. */
  offres: OffreRecommandee[];
}