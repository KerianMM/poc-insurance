import { describe, expect, it } from 'vitest';
import { RegleMedecinesDouces } from './regle-medecines-douces';
import type { ReponseMatching } from '../reponse-matching';

describe('RegleMedecinesDouces', () => {
  it('retourne null quand MEDECINES_DOUCES absente', () => {
    expect(new RegleMedecinesDouces().appliquer([])).toBeNull();
  });

  it('retourne null quand MEDECINES_DOUCES = MEDECINES_DOUCES_JAMAIS', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'MEDECINES_DOUCES', clesOptions: ['MEDECINES_DOUCES_JAMAIS'] }];
    expect(new RegleMedecinesDouces().appliquer(reponses)).toBeNull();
  });

  it("exprime 'occasionnel' quand MEDECINES_DOUCES = MEDECINES_DOUCES_OCCASIONNEL", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'MEDECINES_DOUCES', clesOptions: ['MEDECINES_DOUCES_OCCASIONNEL'] }];
    expect(new RegleMedecinesDouces().appliquer(reponses)).toEqual({
      besoinId: 'MEDECINES_DOUCES',
      contexte: 'occasionnel',
      eventuel: false,
      questionOrigine: ['MEDECINES_DOUCES'],
    });
  });

  it("exprime 'regulier' quand MEDECINES_DOUCES = MEDECINES_DOUCES_REGULIER", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'MEDECINES_DOUCES', clesOptions: ['MEDECINES_DOUCES_REGULIER'] }];
    expect(new RegleMedecinesDouces().appliquer(reponses)).toEqual({
      besoinId: 'MEDECINES_DOUCES',
      contexte: 'regulier',
      eventuel: false,
      questionOrigine: ['MEDECINES_DOUCES'],
    });
  });
});
