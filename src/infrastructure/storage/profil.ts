import type { Besoin } from './offre';
import type { Question } from './questionnaire';
import type { Recommandation } from './recommandation';

export interface Reponse {
  id: string;
  question: Question;
  valeurs: string[];
}

/**
 * Besoin déclaré par l'utilisateur à partir de ses réponses. Le même Besoin
 * catalogue (ex : PROTHESE_DENTAIRE) peut être `eventuel` ou non selon le
 * contexte utilisateur ("dans les 12 mois" → true, "un jour" → false).
 */
export interface BesoinExprime {
  id: string;
  besoin: Besoin;
  /** Id de la Question dont la réponse a déclenché l'expression du besoin. */
  questionOrigine: string;
  contexte: string;
  /** Vrai si besoin à court terme (déclencheur de veto). */
  eventuel: boolean;
}

export interface Profil {
  id: string;
  dateCreation: Date;
  /** Dénormalisé depuis la Reponse PRIORITES pour accès direct. */
  ponderationImmediatete: number;
  /** Dénormalisé depuis la Reponse PRIORITES pour accès direct. */
  ponderationLisibilite: number;
  /** Dénormalisé depuis la Reponse PRIORITES pour accès direct. */
  ponderationEvolutivite: number;
  reponses: Reponse[];
  besoinsExprimes: BesoinExprime[];
  /** Au plus une recommandation ; un nouveau matching écrase la précédente. */
  recommandation?: Recommandation;
}