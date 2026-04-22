import { describe, expect, it } from 'vitest';
import { RegleAllocationNaissance } from './regle-allocation-naissance';
import type { ReponseMatching } from './reponse-matching';

describe('RegleAllocationNaissance', () => {
  it('retourne null quand Q3 absente', () => {
    expect(new RegleAllocationNaissance().appliquer([])).toBeNull();
  });

  it('retourne null quand Q3 = Q3_NON', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q3', clesOptions: ['Q3_NON'] }];
    expect(new RegleAllocationNaissance().appliquer(reponses)).toBeNull();
  });

  it("exprime 'projete' quand Q3 = Q3_OUI", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q3', clesOptions: ['Q3_OUI'] }];
    expect(new RegleAllocationNaissance().appliquer(reponses)).toEqual({
      besoinId: 'ALLOCATION_NAISSANCE',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['Q3'],
    });
  });
});
