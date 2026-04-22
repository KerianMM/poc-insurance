import { describe, expect, it } from 'vitest';
import { RegleAuditionClasseII } from './regle-audition-classe-ii';
import type { ReponseMatching } from './reponse-matching';

describe('RegleAuditionClasseII', () => {
  it('retourne null quand Q10 absente', () => {
    expect(new RegleAuditionClasseII().appliquer([])).toBeNull();
  });

  it('retourne null quand Q10 = Q10_NON', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q10', clesOptions: ['Q10_NON'] }];
    expect(new RegleAuditionClasseII().appliquer(reponses)).toBeNull();
  });

  it("exprime 'actif' quand Q10 = Q10_OUI", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q10', clesOptions: ['Q10_OUI'] }];
    expect(new RegleAuditionClasseII().appliquer(reponses)).toEqual({
      besoinId: 'AUDITION_CLASSE_II',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['Q10'],
    });
  });
});
