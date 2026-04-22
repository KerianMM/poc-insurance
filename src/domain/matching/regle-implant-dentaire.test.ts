import { describe, expect, it } from 'vitest';
import type { CleOption, CleQuestion, Question, TypeQuestion } from '../profil/question';
import type { Reponse } from '../profil/reponse';
import { RegleImplantDentaire } from './regle-implant-dentaire';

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
  ['Q6_AUCUN', 'Q6_PROTHESE', 'Q6_IMPLANT', 'Q6_ORTHODONTIE', 'Q6_INCERTAIN'],
  'CHOIX_MULTIPLE',
);

describe('RegleImplantDentaire', () => {
  it('retourne null quand Q6 absente', () => {
    expect(new RegleImplantDentaire().appliquer([])).toBeNull();
  });

  it('retourne null quand Q6 ne contient pas Q6_IMPLANT', () => {
    expect(
      new RegleImplantDentaire().appliquer([reponseA(Q6, 'Q6_PROTHESE')]),
    ).toBeNull();
  });

  it('ne déclenche pas sur Q6_INCERTAIN', () => {
    expect(
      new RegleImplantDentaire().appliquer([reponseA(Q6, 'Q6_INCERTAIN')]),
    ).toBeNull();
  });

  it("exprime 'actif' quand Q6 contient Q6_IMPLANT", () => {
    expect(
      new RegleImplantDentaire().appliquer([reponseA(Q6, 'Q6_IMPLANT')]),
    ).toEqual({
      besoinId: 'IMPLANT_DENTAIRE',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['Q6'],
    });
  });

  it('déclenche en présence de plusieurs options incluant Q6_IMPLANT', () => {
    expect(
      new RegleImplantDentaire().appliquer([
        reponseA(Q6, 'Q6_PROTHESE', 'Q6_IMPLANT'),
      ]),
    ).toEqual({
      besoinId: 'IMPLANT_DENTAIRE',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['Q6'],
    });
  });
});
