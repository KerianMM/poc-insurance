import type { Question } from './questionnaire';
import type { Recommandation } from './recommandation';

export interface Reponse {
  id: string;
  question: Question;
  valeurs: string[];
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
  /** Au plus une recommandation ; un nouveau matching écrase la précédente. */
  recommandation?: Recommandation;
}