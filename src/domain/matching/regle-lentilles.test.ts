import { describe, expect, it } from 'vitest';
import { RegleLentilles } from './regle-lentilles';
import type { ReponseMatching } from './reponse-matching';

describe('RegleLentilles', () => {
  it('retourne null quand Q5.2 absente', () => {
    expect(new RegleLentilles().appliquer([])).toBeNull();
  });

  it('retourne null quand Q5.2 = Q5_2_NON', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q5_2', clesOptions: ['Q5_2_NON'] }];
    expect(new RegleLentilles().appliquer(reponses)).toBeNull();
  });

  it("exprime 'quotidien' quand Q5.2 = Q5_2_OUI", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q5_2', clesOptions: ['Q5_2_OUI'] }];
    expect(new RegleLentilles().appliquer(reponses)).toEqual({
      besoinId: 'LENTILLES',
      contexte: 'quotidien',
      eventuel: false,
      questionOrigine: ['Q5_2'],
    });
  });
});
