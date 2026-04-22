import { describe, expect, it } from 'vitest';
import type { CleOption, CleQuestion, Question } from '../profil/question';
import type { Reponse } from '../profil/reponse';
import { RegleDepassementsHonoraires } from './regle-depassements-honoraires';

function questionAvecOptions(
  cle: CleQuestion,
  optionsCles: readonly CleOption[],
): Question {
  return {
    id: `id-${cle}`,
    cle,
    libelle: cle,
    type: 'CHOIX_UNIQUE',
    options: optionsCles.map((ocle) => ({
      id: `id-${ocle}`,
      cle: ocle,
      libelle: ocle,
    })),
    conditionAffichage: { type: 'TOUJOURS' },
  };
}

function reponseA(question: Question, optionCle: CleOption): Reponse {
  const option = question.options.find((o) => o.cle === optionCle);
  if (!option) throw new Error(`Option ${optionCle} absente`);
  return { id: `r-${question.cle}-${optionCle}`, question, valeurs: [option.id] };
}

const Q8 = questionAvecOptions('Q8', ['Q8_JAMAIS', 'Q8_PARFOIS', 'Q8_REGULIEREMENT']);

describe('RegleDepassementsHonoraires', () => {
  it('retourne null quand Q8 absente', () => {
    expect(new RegleDepassementsHonoraires().appliquer([])).toBeNull();
  });

  it('retourne null quand Q8 = Q8_JAMAIS', () => {
    expect(
      new RegleDepassementsHonoraires().appliquer([reponseA(Q8, 'Q8_JAMAIS')]),
    ).toBeNull();
  });

  it('retourne null quand Q8 = Q8_PARFOIS (socle suffit)', () => {
    expect(
      new RegleDepassementsHonoraires().appliquer([reponseA(Q8, 'Q8_PARFOIS')]),
    ).toBeNull();
  });

  it("exprime 'regulier' quand Q8 = Q8_REGULIEREMENT", () => {
    expect(
      new RegleDepassementsHonoraires().appliquer([reponseA(Q8, 'Q8_REGULIEREMENT')]),
    ).toEqual({
      besoinId: 'DEPASSEMENTS_HONORAIRES',
      contexte: 'regulier',
      eventuel: false,
      questionOrigine: ['Q8'],
    });
  });
});
