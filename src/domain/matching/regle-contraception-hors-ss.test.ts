import { describe, expect, it } from 'vitest';
import type { CleOption, CleQuestion, Question } from '../profil/question';
import type { Reponse } from '../profil/reponse';
import { RegleContraceptionHorsSS } from './regle-contraception-hors-ss';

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

const Q3 = questionAvecOptions('Q3', ['Q3_OUI', 'Q3_NON']);

describe('RegleContraceptionHorsSS', () => {
  it('retourne null quand Q3 absente', () => {
    expect(new RegleContraceptionHorsSS().appliquer([])).toBeNull();
  });

  it('retourne null quand Q3 = Q3_NON', () => {
    expect(
      new RegleContraceptionHorsSS().appliquer([reponseA(Q3, 'Q3_NON')]),
    ).toBeNull();
  });

  it("exprime 'projete' quand Q3 = Q3_OUI", () => {
    expect(
      new RegleContraceptionHorsSS().appliquer([reponseA(Q3, 'Q3_OUI')]),
    ).toEqual({
      besoinId: 'CONTRACEPTION_HORS_SS',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['Q3'],
    });
  });
});
