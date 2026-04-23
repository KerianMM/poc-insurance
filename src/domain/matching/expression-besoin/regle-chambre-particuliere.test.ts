import { describe, expect, it } from 'vitest';
import { RegleChambreParticuliere } from './regle-chambre-particuliere';
import type { ReponseMatching } from '../reponse-matching';

describe('RegleChambreParticuliere', () => {
  it('retourne null quand HOSPITALISATION absente', () => {
    expect(new RegleChambreParticuliere().appliquer([])).toBeNull();
  });

  it('retourne null quand HOSPITALISATION = HOSPITALISATION_ESSENTIEL', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'HOSPITALISATION', clesOptions: ['HOSPITALISATION_ESSENTIEL'] }];
    expect(new RegleChambreParticuliere().appliquer(reponses)).toBeNull();
  });

  it("exprime 'seule' quand HOSPITALISATION = HOSPITALISATION_CHAMBRE_SEULE", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'HOSPITALISATION', clesOptions: ['HOSPITALISATION_CHAMBRE_SEULE'] }];
    expect(new RegleChambreParticuliere().appliquer(reponses)).toEqual({
      besoinId: 'CHAMBRE_PARTICULIERE',
      contexte: 'seule',
      eventuel: false,
      questionOrigine: ['HOSPITALISATION'],
    });
  });

  it("exprime 'confort_max' quand HOSPITALISATION = HOSPITALISATION_CONFORT_MAX", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'HOSPITALISATION', clesOptions: ['HOSPITALISATION_CONFORT_MAX'] }];
    expect(new RegleChambreParticuliere().appliquer(reponses)).toEqual({
      besoinId: 'CHAMBRE_PARTICULIERE',
      contexte: 'confort_max',
      eventuel: false,
      questionOrigine: ['HOSPITALISATION'],
    });
  });
});
