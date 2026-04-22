import { describe, expect, it } from 'vitest';
import { RegleImplantDentaire } from './regle-implant-dentaire';
import type { ReponseMatching } from './reponse-matching';

describe('RegleImplantDentaire', () => {
  it('retourne null quand Q6 absente', () => {
    expect(new RegleImplantDentaire().appliquer([])).toBeNull();
  });

  it('retourne null quand Q6 ne contient pas Q6_IMPLANT', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q6', clesOptions: ['Q6_PROTHESE'] }];
    expect(new RegleImplantDentaire().appliquer(reponses)).toBeNull();
  });

  it('ne déclenche pas sur Q6_INCERTAIN', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q6', clesOptions: ['Q6_INCERTAIN'] }];
    expect(new RegleImplantDentaire().appliquer(reponses)).toBeNull();
  });

  it("exprime 'actif' quand Q6 contient Q6_IMPLANT", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q6', clesOptions: ['Q6_IMPLANT'] }];
    expect(new RegleImplantDentaire().appliquer(reponses)).toEqual({
      besoinId: 'IMPLANT_DENTAIRE',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['Q6'],
    });
  });

  it('déclenche en présence de plusieurs options incluant Q6_IMPLANT', () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'Q6', clesOptions: ['Q6_PROTHESE', 'Q6_IMPLANT'] },
    ];
    expect(new RegleImplantDentaire().appliquer(reponses)).toEqual({
      besoinId: 'IMPLANT_DENTAIRE',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['Q6'],
    });
  });
});
