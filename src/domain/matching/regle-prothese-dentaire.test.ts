import { describe, expect, it } from 'vitest';
import type { CleOption, CleQuestion, Question, TypeQuestion } from '../profil/question';
import type { Reponse } from '../profil/reponse';
import { RegleProtheseDentaire } from './regle-prothese-dentaire';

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

const Q6 = questionAvecOptions(
  'Q6',
  [
    'Q6_AUCUN',
    'Q6_PROTHESE',
    'Q6_IMPLANT',
    'Q6_ORTHODONTIE',
    'Q6_PARODONTOLOGIE',
    'Q6_INCERTAIN',
  ],
  'CHOIX_MULTIPLE',
);
const Q6_1 = questionAvecOptions('Q6_1', ['Q6_1_OUI', 'Q6_1_NON']);

describe('RegleProtheseDentaire', () => {
  it('retourne null quand Q6 absente', () => {
    expect(new RegleProtheseDentaire().appliquer([])).toBeNull();
  });

  it('retourne null quand Q6 ne contient ni PROTHESE ni INCERTAIN', () => {
    expect(
      new RegleProtheseDentaire().appliquer([reponseA(Q6, 'Q6_IMPLANT')]),
    ).toBeNull();
  });

  it("exprime 'envisage' sans eventuel quand Q6_PROTHESE et Q6.1 absente", () => {
    expect(
      new RegleProtheseDentaire().appliquer([reponseA(Q6, 'Q6_PROTHESE')]),
    ).toEqual({
      besoinId: 'PROTHESE_DENTAIRE',
      contexte: 'envisage',
      eventuel: false,
      questionOrigine: ['Q6'],
    });
  });

  it("exprime 'envisage' sans eventuel quand Q6_PROTHESE et Q6.1 = Q6_1_NON", () => {
    expect(
      new RegleProtheseDentaire().appliquer([
        reponseA(Q6, 'Q6_PROTHESE'),
        reponseA(Q6_1, 'Q6_1_NON'),
      ]),
    ).toEqual({
      besoinId: 'PROTHESE_DENTAIRE',
      contexte: 'envisage',
      eventuel: false,
      questionOrigine: ['Q6'],
    });
  });

  it("exprime 'envisage' avec eventuel true quand Q6_PROTHESE et Q6.1 = Q6_1_OUI (< 12 mois)", () => {
    expect(
      new RegleProtheseDentaire().appliquer([
        reponseA(Q6, 'Q6_PROTHESE'),
        reponseA(Q6_1, 'Q6_1_OUI'),
      ]),
    ).toEqual({
      besoinId: 'PROTHESE_DENTAIRE',
      contexte: 'envisage',
      eventuel: true,
      questionOrigine: ['Q6', 'Q6_1'],
    });
  });

  it("exprime 'incertain' quand Q6 contient Q6_INCERTAIN seul", () => {
    expect(
      new RegleProtheseDentaire().appliquer([reponseA(Q6, 'Q6_INCERTAIN')]),
    ).toEqual({
      besoinId: 'PROTHESE_DENTAIRE',
      contexte: 'incertain',
      eventuel: false,
      questionOrigine: ['Q6'],
    });
  });

  it("priorité : Q6_PROTHESE + Q6_INCERTAIN → 'envisage'", () => {
    expect(
      new RegleProtheseDentaire().appliquer([
        reponseA(Q6, 'Q6_PROTHESE', 'Q6_INCERTAIN'),
      ]),
    ).toEqual({
      besoinId: 'PROTHESE_DENTAIRE',
      contexte: 'envisage',
      eventuel: false,
      questionOrigine: ['Q6'],
    });
  });
});
