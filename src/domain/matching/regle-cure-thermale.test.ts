import { describe, expect, it } from 'vitest';
import { RegleCureThermale } from './regle-cure-thermale';
import type { ReponseMatching } from './reponse-matching';

describe('RegleCureThermale', () => {
  it('retourne null quand Q11 absente', () => {
    expect(new RegleCureThermale().appliquer([])).toBeNull();
  });

  it('retourne null quand Q11 = Q11_NON', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q11', clesOptions: ['Q11_NON'] }];
    expect(new RegleCureThermale().appliquer(reponses)).toBeNull();
  });

  it("exprime 'envisagee' quand Q11 = Q11_OUI", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q11', clesOptions: ['Q11_OUI'] }];
    expect(new RegleCureThermale().appliquer(reponses)).toEqual({
      besoinId: 'CURE_THERMALE',
      contexte: 'envisagee',
      eventuel: false,
      questionOrigine: ['Q11'],
    });
  });
});
