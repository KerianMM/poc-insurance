import { describe, expect, it } from 'vitest';
import type { CleOption, CleQuestion, Question } from '../profil/question';
import type { Reponse } from '../profil/reponse';
import { RegleLitAccompagnant } from './regle-lit-accompagnant';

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

const Q7 = questionAvecOptions('Q7', [
  'Q7_ESSENTIEL',
  'Q7_CHAMBRE_SEULE',
  'Q7_CONFORT_MAX',
]);

describe('RegleLitAccompagnant', () => {
  it('retourne null quand Q7 absente', () => {
    expect(new RegleLitAccompagnant().appliquer([])).toBeNull();
  });

  it('retourne null quand Q7 = Q7_ESSENTIEL', () => {
    expect(
      new RegleLitAccompagnant().appliquer([reponseA(Q7, 'Q7_ESSENTIEL')]),
    ).toBeNull();
  });

  it('retourne null quand Q7 = Q7_CHAMBRE_SEULE', () => {
    expect(
      new RegleLitAccompagnant().appliquer([reponseA(Q7, 'Q7_CHAMBRE_SEULE')]),
    ).toBeNull();
  });

  it("exprime 'actif' quand Q7 = Q7_CONFORT_MAX", () => {
    expect(
      new RegleLitAccompagnant().appliquer([reponseA(Q7, 'Q7_CONFORT_MAX')]),
    ).toEqual({
      besoinId: 'LIT_ACCOMPAGNANT',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['Q7'],
    });
  });
});
