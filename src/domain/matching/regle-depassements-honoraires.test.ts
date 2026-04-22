import { describe, expect, it } from 'vitest';
import { RegleDepassementsHonoraires } from './regle-depassements-honoraires';
import type { ReponseMatching } from './reponse-matching';

describe('RegleDepassementsHonoraires', () => {
  it('retourne null quand Q8 absente', () => {
    expect(new RegleDepassementsHonoraires().appliquer([])).toBeNull();
  });

  it('retourne null quand Q8 = Q8_JAMAIS', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q8', clesOptions: ['Q8_JAMAIS'] }];
    expect(new RegleDepassementsHonoraires().appliquer(reponses)).toBeNull();
  });

  it('retourne null quand Q8 = Q8_PARFOIS (socle suffit)', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q8', clesOptions: ['Q8_PARFOIS'] }];
    expect(new RegleDepassementsHonoraires().appliquer(reponses)).toBeNull();
  });

  it("exprime 'regulier' quand Q8 = Q8_REGULIEREMENT", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q8', clesOptions: ['Q8_REGULIEREMENT'] }];
    expect(new RegleDepassementsHonoraires().appliquer(reponses)).toEqual({
      besoinId: 'DEPASSEMENTS_HONORAIRES',
      contexte: 'regulier',
      eventuel: false,
      questionOrigine: ['Q8'],
    });
  });
});
