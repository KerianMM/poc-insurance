import type { TypeQuestion } from './enums';

export interface OptionReponse {
  id: string;
  libelle: string;
}

export interface Question {
  id: string;
  libelle: string;
  type: TypeQuestion;
  /**
   * Expression textuelle interprétée par le métier (ex : "Q1 IN (couple, famille)").
   * Chaîne vide si la question est toujours affichée.
   */
  conditionAffichage: string;
  options: OptionReponse[];
}