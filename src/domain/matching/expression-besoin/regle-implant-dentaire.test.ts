import { describe, expect, it } from 'vitest';
import { RegleImplantDentaire } from './regle-implant-dentaire';
import type { ReponseMatching } from '../reponse-matching';

describe('RegleImplantDentaire', () => {
  it('retourne null quand DENTAIRE absente', () => {
    expect(new RegleImplantDentaire().appliquer([])).toBeNull();
  });

  it('retourne null quand DENTAIRE ne contient pas DENTAIRE_IMPLANT', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'DENTAIRE', clesOptions: ['DENTAIRE_PROTHESE'] }];
    expect(new RegleImplantDentaire().appliquer(reponses)).toBeNull();
  });

  it('ne déclenche pas sur DENTAIRE_INCERTAIN', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'DENTAIRE', clesOptions: ['DENTAIRE_INCERTAIN'] }];
    expect(new RegleImplantDentaire().appliquer(reponses)).toBeNull();
  });

  it("exprime 'actif' quand DENTAIRE contient DENTAIRE_IMPLANT", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'DENTAIRE', clesOptions: ['DENTAIRE_IMPLANT'] }];
    expect(new RegleImplantDentaire().appliquer(reponses)).toEqual({
      besoinId: 'IMPLANT_DENTAIRE',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['DENTAIRE'],
    });
  });

  it('déclenche en présence de plusieurs options incluant DENTAIRE_IMPLANT', () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'DENTAIRE', clesOptions: ['DENTAIRE_PROTHESE', 'DENTAIRE_IMPLANT'] },
    ];
    expect(new RegleImplantDentaire().appliquer(reponses)).toEqual({
      besoinId: 'IMPLANT_DENTAIRE',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['DENTAIRE'],
    });
  });
});
