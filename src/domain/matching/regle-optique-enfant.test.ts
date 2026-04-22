import { describe, expect, it } from 'vitest';
import { RegleOptiqueEnfant } from './regle-optique-enfant';
import type { ReponseMatching } from './reponse-matching';

describe('RegleOptiqueEnfant', () => {
  it('retourne null quand Q4 absente', () => {
    expect(new RegleOptiqueEnfant().appliquer([])).toBeNull();
  });

  it('retourne null quand Q4 = Q4_NON', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q4', clesOptions: ['Q4_NON'] }];
    expect(new RegleOptiqueEnfant().appliquer(reponses)).toBeNull();
  });

  it("exprime 'actif' quand Q4 = Q4_OUI", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q4', clesOptions: ['Q4_OUI'] }];
    expect(new RegleOptiqueEnfant().appliquer(reponses)).toEqual({
      besoinId: 'OPTIQUE_ENFANT',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['Q4'],
    });
  });
});
