import { describe, expect, it } from 'vitest';
import type { CleOption, CleQuestion, Question } from '../profil/question';
import type { Reponse } from '../profil/reponse';
import { RegleAllocationNaissance } from './regle-allocation-naissance';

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

describe('RegleAllocationNaissance', () => {
  it('retourne null quand Q3 absente', () => {
    expect(new RegleAllocationNaissance().appliquer([])).toBeNull();
  });

  it('retourne null quand Q3 = Q3_NON', () => {
    expect(
      new RegleAllocationNaissance().appliquer([reponseA(Q3, 'Q3_NON')]),
    ).toBeNull();
  });

  it("exprime 'projete' quand Q3 = Q3_OUI", () => {
    expect(
      new RegleAllocationNaissance().appliquer([reponseA(Q3, 'Q3_OUI')]),
    ).toEqual({
      besoinId: 'ALLOCATION_NAISSANCE',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['Q3'],
    });
  });
});
