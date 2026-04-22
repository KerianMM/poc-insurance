import { describe, expect, it } from 'vitest';
import type { CleOption, CleQuestion, Question } from '../profil/question';
import type { Reponse } from '../profil/reponse';
import { RegleChambreParticuliere } from './regle-chambre-particuliere';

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

describe('RegleChambreParticuliere', () => {
  it('retourne null quand Q7 absente', () => {
    expect(new RegleChambreParticuliere().appliquer([])).toBeNull();
  });

  it('retourne null quand Q7 = Q7_ESSENTIEL', () => {
    expect(
      new RegleChambreParticuliere().appliquer([reponseA(Q7, 'Q7_ESSENTIEL')]),
    ).toBeNull();
  });

  it("exprime 'seule' quand Q7 = Q7_CHAMBRE_SEULE", () => {
    expect(
      new RegleChambreParticuliere().appliquer([reponseA(Q7, 'Q7_CHAMBRE_SEULE')]),
    ).toEqual({
      besoinId: 'CHAMBRE_PARTICULIERE',
      contexte: 'seule',
      eventuel: false,
      questionOrigine: ['Q7'],
    });
  });

  it("exprime 'confort_max' quand Q7 = Q7_CONFORT_MAX", () => {
    expect(
      new RegleChambreParticuliere().appliquer([reponseA(Q7, 'Q7_CONFORT_MAX')]),
    ).toEqual({
      besoinId: 'CHAMBRE_PARTICULIERE',
      contexte: 'confort_max',
      eventuel: false,
      questionOrigine: ['Q7'],
    });
  });
});
