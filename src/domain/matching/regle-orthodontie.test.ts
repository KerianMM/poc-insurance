import { describe, expect, it } from 'vitest';
import type { CleOption, CleQuestion, Question, TypeQuestion } from '../profil/question';
import type { Reponse } from '../profil/reponse';
import { RegleOrthodontie } from './regle-orthodontie';

function questionAvecOptions(
  cle: CleQuestion,
  optionsCles: readonly CleOption[],
  type: TypeQuestion = 'CHOIX_UNIQUE',
): Question {
  return {
    id: `id-${cle}`,
    cle,
    libelle: cle,
    type,
    options: optionsCles.map((ocle) => ({
      id: `id-${ocle}`,
      cle: ocle,
      libelle: ocle,
    })),
    conditionAffichage: { type: 'TOUJOURS' },
  };
}

function reponseA(question: Question, ...optionCles: CleOption[]): Reponse {
  const valeurs = optionCles.map((ocle) => {
    const o = question.options.find((op) => op.cle === ocle);
    if (!o) throw new Error(`Option ${ocle} absente`);
    return o.id;
  });
  return { id: `r-${question.cle}-${optionCles.join('-')}`, question, valeurs };
}

const Q4 = questionAvecOptions('Q4', ['Q4_OUI', 'Q4_NON']);
const Q6 = questionAvecOptions(
  'Q6',
  ['Q6_AUCUN', 'Q6_PROTHESE', 'Q6_IMPLANT', 'Q6_ORTHODONTIE', 'Q6_INCERTAIN'],
  'CHOIX_MULTIPLE',
);

describe('RegleOrthodontie', () => {
  it('retourne null quand ni Q4 ni Q6 ne déclenchent', () => {
    expect(new RegleOrthodontie().appliquer([])).toBeNull();
    expect(
      new RegleOrthodontie().appliquer([
        reponseA(Q4, 'Q4_NON'),
        reponseA(Q6, 'Q6_PROTHESE'),
      ]),
    ).toBeNull();
  });

  it("exprime 'enfant' quand Q4 = Q4_OUI seul", () => {
    expect(
      new RegleOrthodontie().appliquer([reponseA(Q4, 'Q4_OUI')]),
    ).toEqual({
      besoinId: 'ORTHODONTIE',
      contexte: 'enfant',
      eventuel: false,
      questionOrigine: ['Q4'],
    });
  });

  it("exprime 'adulte' quand Q6 contient Q6_ORTHODONTIE seul", () => {
    expect(
      new RegleOrthodontie().appliquer([reponseA(Q6, 'Q6_ORTHODONTIE')]),
    ).toEqual({
      besoinId: 'ORTHODONTIE',
      contexte: 'adulte',
      eventuel: false,
      questionOrigine: ['Q6'],
    });
  });

  it("exprime 'mixte' avec origine ['Q4', 'Q6'] quand les deux déclenchent", () => {
    expect(
      new RegleOrthodontie().appliquer([
        reponseA(Q4, 'Q4_OUI'),
        reponseA(Q6, 'Q6_ORTHODONTIE'),
      ]),
    ).toEqual({
      besoinId: 'ORTHODONTIE',
      contexte: 'mixte',
      eventuel: false,
      questionOrigine: ['Q4', 'Q6'],
    });
  });
});
