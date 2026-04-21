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
