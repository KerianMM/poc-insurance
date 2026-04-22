import { describe, expect, it } from 'vitest';
import { RegleChambreParticuliere } from './regle-chambre-particuliere';
import type { ReponseMatching } from './reponse-matching';

describe('RegleChambreParticuliere', () => {
  it('retourne null quand Q7 absente', () => {
    expect(new RegleChambreParticuliere().appliquer([])).toBeNull();
  });

  it('retourne null quand Q7 = Q7_ESSENTIEL', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q7', clesOptions: ['Q7_ESSENTIEL'] }];
    expect(new RegleChambreParticuliere().appliquer(reponses)).toBeNull();
  });

  it("exprime 'seule' quand Q7 = Q7_CHAMBRE_SEULE", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q7', clesOptions: ['Q7_CHAMBRE_SEULE'] }];
    expect(new RegleChambreParticuliere().appliquer(reponses)).toEqual({
      besoinId: 'CHAMBRE_PARTICULIERE',
      contexte: 'seule',
      eventuel: false,
      questionOrigine: ['Q7'],
    });
  });

  it("exprime 'confort_max' quand Q7 = Q7_CONFORT_MAX", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q7', clesOptions: ['Q7_CONFORT_MAX'] }];
    expect(new RegleChambreParticuliere().appliquer(reponses)).toEqual({
      besoinId: 'CHAMBRE_PARTICULIERE',
      contexte: 'confort_max',
      eventuel: false,
      questionOrigine: ['Q7'],
    });
  });
});
