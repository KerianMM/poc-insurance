import { describe, expect, it } from 'vitest';
import { RegleAllocationNaissance } from './regle-allocation-naissance';
import type { ReponseMatching } from '../reponse-matching';

describe('RegleAllocationNaissance', () => {
  it('retourne null quand PROJET_ENFANT absente', () => {
    expect(new RegleAllocationNaissance().appliquer([])).toBeNull();
  });

  it('retourne null quand PROJET_ENFANT = PROJET_ENFANT_NON', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'PROJET_ENFANT', clesOptions: ['PROJET_ENFANT_NON'] }];
    expect(new RegleAllocationNaissance().appliquer(reponses)).toBeNull();
  });

  it("exprime 'projete' quand PROJET_ENFANT = PROJET_ENFANT_OUI", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'PROJET_ENFANT', clesOptions: ['PROJET_ENFANT_OUI'] }];
    expect(new RegleAllocationNaissance().appliquer(reponses)).toEqual({
      besoinId: 'ALLOCATION_NAISSANCE',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['PROJET_ENFANT'],
    });
  });
});
