import { describe, expect, it } from 'vitest';
import { RegleOrthodontie } from './regle-orthodontie';
import type { ReponseMatching } from './reponse-matching';

describe('RegleOrthodontie', () => {
  it('retourne null quand ni Q4 ni Q6 ne déclenchent', () => {
    expect(new RegleOrthodontie().appliquer([])).toBeNull();
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'Q4', clesOptions: ['Q4_NON'] },
      { cleQuestion: 'Q6', clesOptions: ['Q6_PROTHESE'] },
    ];
    expect(new RegleOrthodontie().appliquer(reponses)).toBeNull();
  });

  it("exprime 'enfant' quand Q4 = Q4_OUI seul", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q4', clesOptions: ['Q4_OUI'] }];
    expect(new RegleOrthodontie().appliquer(reponses)).toEqual({
      besoinId: 'ORTHODONTIE',
      contexte: 'enfant',
      eventuel: false,
      questionOrigine: ['Q4'],
    });
  });

  it("exprime 'adulte' quand Q6 contient Q6_ORTHODONTIE seul", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q6', clesOptions: ['Q6_ORTHODONTIE'] }];
    expect(new RegleOrthodontie().appliquer(reponses)).toEqual({
      besoinId: 'ORTHODONTIE',
      contexte: 'adulte',
      eventuel: false,
      questionOrigine: ['Q6'],
    });
  });

  it("exprime 'mixte' avec origine ['Q4', 'Q6'] quand les deux déclenchent", () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'Q4', clesOptions: ['Q4_OUI'] },
      { cleQuestion: 'Q6', clesOptions: ['Q6_ORTHODONTIE'] },
    ];
    expect(new RegleOrthodontie().appliquer(reponses)).toEqual({
      besoinId: 'ORTHODONTIE',
      contexte: 'mixte',
      eventuel: false,
      questionOrigine: ['Q4', 'Q6'],
    });
  });
});
