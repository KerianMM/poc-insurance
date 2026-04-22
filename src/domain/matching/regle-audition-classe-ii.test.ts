import { describe, expect, it } from 'vitest';
import type { CleOption, CleQuestion, Question } from '../profil/question';
import type { Reponse } from '../profil/reponse';
import { RegleAuditionClasseII } from './regle-audition-classe-ii';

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

const Q10 = questionAvecOptions('Q10', ['Q10_OUI', 'Q10_NON']);

describe('RegleAuditionClasseII', () => {
  it('retourne null quand Q10 absente', () => {
    expect(new RegleAuditionClasseII().appliquer([])).toBeNull();
  });

  it('retourne null quand Q10 = Q10_NON', () => {
    expect(
      new RegleAuditionClasseII().appliquer([reponseA(Q10, 'Q10_NON')]),
    ).toBeNull();
  });

  it("exprime 'actif' quand Q10 = Q10_OUI", () => {
    expect(
      new RegleAuditionClasseII().appliquer([reponseA(Q10, 'Q10_OUI')]),
    ).toEqual({
      besoinId: 'AUDITION_CLASSE_II',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['Q10'],
    });
  });
});
