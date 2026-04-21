import type { Question } from './question';

/**
 * Réponse enregistrée par un Profil sur une Question. Entité interne de
 * l'aggregate Profil : ne se manipule jamais hors du root.
 *
 * Invariant de forme selon `question.type`, vérifié par `Profil.repondre` :
 *  - CHOIX_UNIQUE        : exactement 1 valeur (id d'une OptionReponse de la Question)
 *  - CHOIX_MULTIPLE      : 1..n valeurs distinctes (ids d'OptionReponse de la Question)
 *  - REPARTITION_POINTS  : exactement 3 entiers ≥ 0 dont la somme vaut 5
 */
export interface Reponse {
  id: string;
  question: Question;
  valeurs: string[];
}
