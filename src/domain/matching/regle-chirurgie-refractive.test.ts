import { describe, expect, it } from 'vitest';
import type { CleOption, CleQuestion, Question } from '../profil/question';
import type { Reponse } from '../profil/reponse';
import { RegleChirurgieRefractive } from './regle-chirurgie-refractive';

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

const Q5_3 = questionAvecOptions('Q5_3', ['Q5_3_OUI', 'Q5_3_NON']);

describe('RegleChirurgieRefractive', () => {
  it('retourne null quand Q5.3 absente', () => {
    expect(new RegleChirurgieRefractive().appliquer([])).toBeNull();
  });

  it('retourne null quand Q5.3 = Q5_3_NON', () => {
    expect(
      new RegleChirurgieRefractive().appliquer([reponseA(Q5_3, 'Q5_3_NON')]),
    ).toBeNull();
  });

  it("exprime 'envisagee' quand Q5.3 = Q5_3_OUI", () => {
    expect(
      new RegleChirurgieRefractive().appliquer([reponseA(Q5_3, 'Q5_3_OUI')]),
    ).toEqual({
      besoinId: 'CHIRURGIE_REFRACTIVE',
      contexte: 'envisagee',
      eventuel: false,
      questionOrigine: ['Q5_3'],
    });
  });
});
