import type { CleOption, CleQuestion } from '../shared/questionnaire-cles';
import type { ReponseMatching } from './reponse-matching';

export function trouverReponse(
  reponses: readonly ReponseMatching[],
  cle: CleQuestion,
): ReponseMatching | undefined {
  return reponses.find((r) => r.cleQuestion === cle);
}

export function contientOption(
  reponse: ReponseMatching,
  cle: CleOption,
): boolean {
  return reponse.clesOptions.includes(cle);
}
