import type { CleOption, CleQuestion } from '../shared/questionnaire-cles';

export type { CleOption, CleQuestion };

export type TypeQuestion =
  | 'CHOIX_UNIQUE'
  | 'CHOIX_MULTIPLE'
  | 'REPARTITION_POINTS';

export interface OptionReponse {
  id: string;
  cle: CleOption;
  libelle: string;
}

export type ConditionAffichage =
  | { type: 'TOUJOURS' }
  | {
      type: 'REPONSE_PARMI';
      questionCle: CleQuestion;
      optionsCles: CleOption[];
    };

export interface Question {
  id: string;
  cle: CleQuestion;
  libelle: string;
  type: TypeQuestion;
  options: OptionReponse[];
  conditionAffichage: ConditionAffichage;
}
