import { describe, expect, it } from 'vitest';
import { RegleMedecinesDouces } from './regle-medecines-douces';
import type { ReponseMatching } from './reponse-matching';

describe('RegleMedecinesDouces', () => {
  it('retourne null quand Q9 absente', () => {
    expect(new RegleMedecinesDouces().appliquer([])).toBeNull();
  });

  it('retourne null quand Q9 = Q9_JAMAIS', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q9', clesOptions: ['Q9_JAMAIS'] }];
    expect(new RegleMedecinesDouces().appliquer(reponses)).toBeNull();
  });

  it("exprime 'occasionnel' quand Q9 = Q9_OCCASIONNEL", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q9', clesOptions: ['Q9_OCCASIONNEL'] }];
    expect(new RegleMedecinesDouces().appliquer(reponses)).toEqual({
      besoinId: 'MEDECINES_DOUCES',
      contexte: 'occasionnel',
      eventuel: false,
      questionOrigine: ['Q9'],
    });
  });

  it("exprime 'regulier' quand Q9 = Q9_REGULIER", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q9', clesOptions: ['Q9_REGULIER'] }];
    expect(new RegleMedecinesDouces().appliquer(reponses)).toEqual({
      besoinId: 'MEDECINES_DOUCES',
      contexte: 'regulier',
      eventuel: false,
      questionOrigine: ['Q9'],
    });
  });
});
