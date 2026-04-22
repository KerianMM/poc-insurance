import type { CleOption, CleQuestion } from '../profil/question';
import type { Reponse } from '../profil/reponse';

export function trouverReponse(
  reponses: readonly Reponse[],
  cle: CleQuestion,
): Reponse | undefined {
  return reponses.find((r) => r.question.cle === cle);
}

export function contientOption(reponse: Reponse, cle: CleOption): boolean {
  return reponse.valeurs.some(
    (v) => reponse.question.options.find((o) => o.id === v)?.cle === cle,
  );
}
