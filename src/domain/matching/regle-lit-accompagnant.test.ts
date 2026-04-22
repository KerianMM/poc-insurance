import { describe, expect, it } from 'vitest';
import { RegleLitAccompagnant } from './regle-lit-accompagnant';
import type { ReponseMatching } from './reponse-matching';

describe('RegleLitAccompagnant', () => {
  it('retourne null quand Q7 absente', () => {
    expect(new RegleLitAccompagnant().appliquer([])).toBeNull();
  });

  it('retourne null quand Q7 = Q7_ESSENTIEL', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q7', clesOptions: ['Q7_ESSENTIEL'] }];
    expect(new RegleLitAccompagnant().appliquer(reponses)).toBeNull();
  });

  it('retourne null quand Q7 = Q7_CHAMBRE_SEULE', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q7', clesOptions: ['Q7_CHAMBRE_SEULE'] }];
    expect(new RegleLitAccompagnant().appliquer(reponses)).toBeNull();
  });

  it("exprime 'actif' quand Q7 = Q7_CONFORT_MAX", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q7', clesOptions: ['Q7_CONFORT_MAX'] }];
    expect(new RegleLitAccompagnant().appliquer(reponses)).toEqual({
      besoinId: 'LIT_ACCOMPAGNANT',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['Q7'],
    });
  });
});
