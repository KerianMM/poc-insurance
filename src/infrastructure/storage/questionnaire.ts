import type { CleOption, CleQuestion } from '../../domain/profil/question.ts';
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

/**
 * Catalogue indexé par clé métier. `questions` donne accès direct à chaque
 * Question seedée ; `options` donne accès direct à chaque OptionReponse
 * seedée. Les deux maps contiennent les mêmes instances que celles stockées
 * dans le `Store` — muter une entrée mute l'entité du store.
 */
export interface CatalogueQuestionnaire {
  questions: Map<CleQuestion, Question>;
  options: Map<CleOption, OptionReponse>;
}