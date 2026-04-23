import { describe, expect, it } from 'vitest';
import { RegleLentilles } from './regle-lentilles';
import type { ReponseMatching } from '../reponse-matching';

describe('RegleLentilles', () => {
  it('retourne null quand OPTIQUE.2 absente', () => {
    expect(new RegleLentilles().appliquer([])).toBeNull();
  });

  it('retourne null quand OPTIQUE.2 = OPTIQUE_LENTILLES_NON', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'OPTIQUE_LENTILLES', clesOptions: ['OPTIQUE_LENTILLES_NON'] }];
    expect(new RegleLentilles().appliquer(reponses)).toBeNull();
  });

  it("exprime 'quotidien' quand OPTIQUE.2 = OPTIQUE_LENTILLES_OUI", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'OPTIQUE_LENTILLES', clesOptions: ['OPTIQUE_LENTILLES_OUI'] }];
    expect(new RegleLentilles().appliquer(reponses)).toEqual({
      besoinId: 'LENTILLES',
      contexte: 'quotidien',
      eventuel: false,
      questionOrigine: ['OPTIQUE_LENTILLES'],
    });
  });
});
