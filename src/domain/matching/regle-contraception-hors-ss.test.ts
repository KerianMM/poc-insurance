import { describe, expect, it } from 'vitest';
import { RegleContraceptionHorsSS } from './regle-contraception-hors-ss';
import type { ReponseMatching } from './reponse-matching';

describe('RegleContraceptionHorsSS', () => {
  it('retourne null quand Q3 absente', () => {
    expect(new RegleContraceptionHorsSS().appliquer([])).toBeNull();
  });

  it('retourne null quand Q3 = Q3_NON', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q3', clesOptions: ['Q3_NON'] }];
    expect(new RegleContraceptionHorsSS().appliquer(reponses)).toBeNull();
  });

  it("exprime 'projete' quand Q3 = Q3_OUI", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q3', clesOptions: ['Q3_OUI'] }];
    expect(new RegleContraceptionHorsSS().appliquer(reponses)).toEqual({
      besoinId: 'CONTRACEPTION_HORS_SS',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['Q3'],
    });
  });
});
