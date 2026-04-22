import { describe, expect, it } from 'vitest';
import type { CleOption, CleQuestion, Question } from '../profil/question';
import type { Reponse } from '../profil/reponse';
import { RegleLentilles } from './regle-lentilles';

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

const Q5_2 = questionAvecOptions('Q5_2', ['Q5_2_OUI', 'Q5_2_NON']);

describe('RegleLentilles', () => {
  it('retourne null quand Q5.2 absente', () => {
    expect(new RegleLentilles().appliquer([])).toBeNull();
  });

  it('retourne null quand Q5.2 = Q5_2_NON', () => {
    expect(
      new RegleLentilles().appliquer([reponseA(Q5_2, 'Q5_2_NON')]),
    ).toBeNull();
  });

  it("exprime 'quotidien' quand Q5.2 = Q5_2_OUI", () => {
    expect(
      new RegleLentilles().appliquer([reponseA(Q5_2, 'Q5_2_OUI')]),
    ).toEqual({
      besoinId: 'LENTILLES',
      contexte: 'quotidien',
      eventuel: false,
      questionOrigine: ['Q5_2'],
    });
  });
});
