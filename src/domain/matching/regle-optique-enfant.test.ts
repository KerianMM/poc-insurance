import { describe, expect, it } from 'vitest';
import type { CleOption, CleQuestion, Question } from '../profil/question';
import type { Reponse } from '../profil/reponse';
import { RegleOptiqueEnfant } from './regle-optique-enfant';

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

const Q4 = questionAvecOptions('Q4', ['Q4_OUI', 'Q4_NON']);

describe('RegleOptiqueEnfant', () => {
  it('retourne null quand Q4 absente', () => {
    expect(new RegleOptiqueEnfant().appliquer([])).toBeNull();
  });

  it('retourne null quand Q4 = Q4_NON', () => {
    expect(
      new RegleOptiqueEnfant().appliquer([reponseA(Q4, 'Q4_NON')]),
    ).toBeNull();
  });

  it("exprime 'actif' quand Q4 = Q4_OUI", () => {
    expect(
      new RegleOptiqueEnfant().appliquer([reponseA(Q4, 'Q4_OUI')]),
    ).toEqual({
      besoinId: 'OPTIQUE_ENFANT',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['Q4'],
    });
  });
});
