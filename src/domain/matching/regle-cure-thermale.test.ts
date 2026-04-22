import { describe, expect, it } from 'vitest';
import type { CleOption, CleQuestion, Question } from '../profil/question';
import type { Reponse } from '../profil/reponse';
import { RegleCureThermale } from './regle-cure-thermale';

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

const Q11 = questionAvecOptions('Q11', ['Q11_OUI', 'Q11_NON']);

describe('RegleCureThermale', () => {
  it('retourne null quand Q11 absente', () => {
    expect(new RegleCureThermale().appliquer([])).toBeNull();
  });

  it('retourne null quand Q11 = Q11_NON', () => {
    expect(
      new RegleCureThermale().appliquer([reponseA(Q11, 'Q11_NON')]),
    ).toBeNull();
  });

  it("exprime 'envisagee' quand Q11 = Q11_OUI", () => {
    expect(
      new RegleCureThermale().appliquer([reponseA(Q11, 'Q11_OUI')]),
    ).toEqual({
      besoinId: 'CURE_THERMALE',
      contexte: 'envisagee',
      eventuel: false,
      questionOrigine: ['Q11'],
    });
  });
});
