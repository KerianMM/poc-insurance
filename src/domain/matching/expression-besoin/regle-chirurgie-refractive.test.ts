import { describe, expect, it } from 'vitest';
import { RegleChirurgieRefractive } from './regle-chirurgie-refractive';
import type { ReponseMatching } from '../reponse-matching';

describe('RegleChirurgieRefractive', () => {
  it('retourne null quand OPTIQUE.3 absente', () => {
    expect(new RegleChirurgieRefractive().appliquer([])).toBeNull();
  });

  it('retourne null quand OPTIQUE.3 = OPTIQUE_CHIRURGIE_NON', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'OPTIQUE_CHIRURGIE', clesOptions: ['OPTIQUE_CHIRURGIE_NON'] }];
    expect(new RegleChirurgieRefractive().appliquer(reponses)).toBeNull();
  });

  it("exprime 'envisagee' quand OPTIQUE.3 = OPTIQUE_CHIRURGIE_OUI", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'OPTIQUE_CHIRURGIE', clesOptions: ['OPTIQUE_CHIRURGIE_OUI'] }];
    expect(new RegleChirurgieRefractive().appliquer(reponses)).toEqual({
      besoinId: 'CHIRURGIE_REFRACTIVE',
      contexte: 'envisagee',
      eventuel: false,
      questionOrigine: ['OPTIQUE_CHIRURGIE'],
    });
  });
});
