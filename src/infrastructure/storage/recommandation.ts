import type { EtatCouverture, Scenario } from './enums';
import type { CleBesoin } from './catalogue-besoins';
import type { Offre } from './offre';

/**
 * Snapshot figé au moment du matching : pour chaque offre recommandée ×
 * chaque besoin évalué, l'évaluation est fixée telle qu'elle était à
 * l'instant du scoring. L'immutabilité repose sur l'invariant métier
 * « le catalogue n'est pas muté en cours de vie applicative » — l'Offre
 * pointée reste stable, ses garanties aussi.
 *
 * Auto-suffisant : `besoinId` est la CleBesoin (pas de référence vers un
 * BesoinExprime infra, qui n'est pas peuplé par le pipeline POC).
 */
export interface EvaluationBesoin {
  id: string;
  besoinId: CleBesoin;
  etat: EtatCouverture;
  detail: string;
  veto: boolean;
}

export interface Friction {
  besoinId: CleBesoin;
  etat: EtatCouverture;
  detail: string;
  veto: boolean;
}

/**
 * Pointe par référence vers une Offre **déjà complète** (configuration
 * souscriptible). Il n'y a plus de sélection de composants à
 * recommander — la combinaison est matérialisée dans l'Offre. Le
 * matching score des Offres figées et en retient 1 ou 2.
 *
 * L'exigence de « snapshot figé » de la recommandation est portée par
 * l'invariant métier « le catalogue n'est pas muté en cours de vie
 * applicative » plutôt que par une copie défensive des garanties.
 */
export interface OffreRecommandee {
  id: string;
  rang: number;
  angle: string;
  pointsForts: string[];
  friction: Friction | null;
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