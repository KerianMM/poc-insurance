import type {
  CleOption,
  CleQuestion,
  ConditionAffichage,
} from '../../domain/profil/question.ts';
import type { TypeQuestion } from './enums';

export interface OptionReponse {
  id: string;
  cle: CleOption;
  libelle: string;
}

/**
 * Question du questionnaire avec ses branches conditionnelles.
 *
 * `conditionAffichage` est une expression typée interprétée par le
 * métier (ex : afficher si FOYER ∈ {couple, famille}). `type` distingue
 * choix unique (la majorité), choix multiple (DENTAIRE) et répartition
 * de points (PRIORITES).
 */
export interface Question {
  id: string;
  cle: CleQuestion;
  libelle: string;
  type: TypeQuestion;
  conditionAffichage: ConditionAffichage;
  options: OptionReponse[];
}

export interface CatalogueQuestionnaire {
  questions: Map<CleQuestion, Question>;
  options: Map<CleOption, OptionReponse>;
}
