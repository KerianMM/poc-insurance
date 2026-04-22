import { describe, expect, it } from 'vitest';
import { RegleChirurgieRefractive } from './regle-chirurgie-refractive';
import type { ReponseMatching } from './reponse-matching';

describe('RegleChirurgieRefractive', () => {
  it('retourne null quand Q5.3 absente', () => {
    expect(new RegleChirurgieRefractive().appliquer([])).toBeNull();
  });

  it('retourne null quand Q5.3 = Q5_3_NON', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q5_3', clesOptions: ['Q5_3_NON'] }];
    expect(new RegleChirurgieRefractive().appliquer(reponses)).toBeNull();
  });

  it("exprime 'envisagee' quand Q5.3 = Q5_3_OUI", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q5_3', clesOptions: ['Q5_3_OUI'] }];
    expect(new RegleChirurgieRefractive().appliquer(reponses)).toEqual({
      besoinId: 'CHIRURGIE_REFRACTIVE',
      contexte: 'envisagee',
      eventuel: false,
      questionOrigine: ['Q5_3'],
    });
  });
});
