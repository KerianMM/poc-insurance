import { describe, expect, it } from 'vitest';
import { RegleCureThermale } from './regle-cure-thermale';
import type { ReponseMatching } from '../reponse-matching';

describe('RegleCureThermale', () => {
  it('retourne null quand CURE_THERMALE absente', () => {
    expect(new RegleCureThermale().appliquer([])).toBeNull();
  });

  it('retourne null quand CURE_THERMALE = CURE_THERMALE_NON', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'CURE_THERMALE', clesOptions: ['CURE_THERMALE_NON'] }];
    expect(new RegleCureThermale().appliquer(reponses)).toBeNull();
  });

  it("exprime 'envisagee' quand CURE_THERMALE = CURE_THERMALE_OUI", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'CURE_THERMALE', clesOptions: ['CURE_THERMALE_OUI'] }];
    expect(new RegleCureThermale().appliquer(reponses)).toEqual({
      besoinId: 'CURE_THERMALE',
      contexte: 'envisagee',
      eventuel: false,
      questionOrigine: ['CURE_THERMALE'],
    });
  });
});
