import { describe, expect, it } from 'vitest';
import { RegleDepassementsHonoraires } from './regle-depassements-honoraires';
import type { ReponseMatching } from '../reponse-matching';

describe('RegleDepassementsHonoraires', () => {
  it('retourne null quand SPECIALISTES absente', () => {
    expect(new RegleDepassementsHonoraires().appliquer([])).toBeNull();
  });

  it('retourne null quand SPECIALISTES = SPECIALISTES_JAMAIS', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'SPECIALISTES', clesOptions: ['SPECIALISTES_JAMAIS'] }];
    expect(new RegleDepassementsHonoraires().appliquer(reponses)).toBeNull();
  });

  it('retourne null quand SPECIALISTES = SPECIALISTES_PARFOIS (socle suffit)', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'SPECIALISTES', clesOptions: ['SPECIALISTES_PARFOIS'] }];
    expect(new RegleDepassementsHonoraires().appliquer(reponses)).toBeNull();
  });

  it("exprime 'regulier' quand SPECIALISTES = SPECIALISTES_REGULIEREMENT", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'SPECIALISTES', clesOptions: ['SPECIALISTES_REGULIEREMENT'] }];
    expect(new RegleDepassementsHonoraires().appliquer(reponses)).toEqual({
      besoinId: 'DEPASSEMENTS_HONORAIRES',
      contexte: 'regulier',
      eventuel: false,
      questionOrigine: ['SPECIALISTES'],
    });
  });
});
