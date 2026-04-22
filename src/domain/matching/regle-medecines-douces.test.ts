import { describe, expect, it } from 'vitest';
import type { CleOption, CleQuestion, Question } from '../profil/question';
import type { Reponse } from '../profil/reponse';
import { RegleMedecinesDouces } from './regle-medecines-douces';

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

const Q9 = questionAvecOptions('Q9', ['Q9_JAMAIS', 'Q9_OCCASIONNEL', 'Q9_REGULIER']);

describe('RegleMedecinesDouces', () => {
  it('retourne null quand Q9 absente', () => {
    expect(new RegleMedecinesDouces().appliquer([])).toBeNull();
  });

  it('retourne null quand Q9 = Q9_JAMAIS', () => {
    expect(
      new RegleMedecinesDouces().appliquer([reponseA(Q9, 'Q9_JAMAIS')]),
    ).toBeNull();
  });

  it("exprime 'occasionnel' quand Q9 = Q9_OCCASIONNEL", () => {
    expect(
      new RegleMedecinesDouces().appliquer([reponseA(Q9, 'Q9_OCCASIONNEL')]),
    ).toEqual({
      besoinId: 'MEDECINES_DOUCES',
      contexte: 'occasionnel',
      eventuel: false,
      questionOrigine: ['Q9'],
    });
  });

  it("exprime 'regulier' quand Q9 = Q9_REGULIER", () => {
    expect(
      new RegleMedecinesDouces().appliquer([reponseA(Q9, 'Q9_REGULIER')]),
    ).toEqual({
      besoinId: 'MEDECINES_DOUCES',
      contexte: 'regulier',
      eventuel: false,
      questionOrigine: ['Q9'],
    });
  });
});
