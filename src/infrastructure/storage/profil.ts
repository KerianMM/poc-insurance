import type { Question } from './questionnaire';
import type { Recommandation } from './recommandation';

export interface Reponse {
  id: string;
  question: Question;
  valeurs: string[];
}

/**
 * Les trois champs `ponderation*` sont dénormalisés depuis la Reponse à
 * PRIORITES pour accès direct sans rejouer le parsing. Le métier les
 * synchronise à la création du profil.
 *
 * Cardinalité avec Recommandation : 0..1 — un profil produit au plus une
 * recommandation. Un nouveau matching écrase la précédente.
 */
export interface Profil {
  id: string;
  dateCreation: Date;
  ponderationImmediatete: number;
  ponderationLisibilite: number;
  ponderationEvolutivite: number;
  reponses: Reponse[];
  recommandation?: Recommandation;
}