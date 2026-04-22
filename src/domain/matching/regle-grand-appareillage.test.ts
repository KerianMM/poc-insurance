import { describe, expect, it } from 'vitest';
import type { CleOption, CleQuestion, Question } from '../profil/question';
import type { Reponse } from '../profil/reponse';
import { RegleGrandAppareillage } from './regle-grand-appareillage';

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

const Q12 = questionAvecOptions('Q12', [
  'Q12_AUCUNE',
  'Q12_GROSSESSE',
  'Q12_ONCOLOGIE',
  'Q12_APPAREILLAGE',
]);

describe('RegleGrandAppareillage', () => {
  it('retourne null quand Q12 absente', () => {
    expect(new RegleGrandAppareillage().appliquer([])).toBeNull();
  });

  it('retourne null quand Q12 = Q12_AUCUNE', () => {
    expect(
      new RegleGrandAppareillage().appliquer([reponseA(Q12, 'Q12_AUCUNE')]),
    ).toBeNull();
  });

  it('retourne null quand Q12 = Q12_ONCOLOGIE (non-appareillage)', () => {
    expect(
      new RegleGrandAppareillage().appliquer([reponseA(Q12, 'Q12_ONCOLOGIE')]),
    ).toBeNull();
  });

  it("exprime 'actif' avec eventuel true quand Q12 = Q12_APPAREILLAGE", () => {
    expect(
      new RegleGrandAppareillage().appliquer([reponseA(Q12, 'Q12_APPAREILLAGE')]),
    ).toEqual({
      besoinId: 'GRAND_APPAREILLAGE',
      contexte: 'actif',
      eventuel: true,
      questionOrigine: ['Q12'],
    });
  });
});
