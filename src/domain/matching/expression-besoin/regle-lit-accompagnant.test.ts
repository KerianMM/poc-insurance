import { describe, expect, it } from 'vitest';
import { RegleLitAccompagnant } from './regle-lit-accompagnant';
import type { ReponseMatching } from '../reponse-matching';

describe('RegleLitAccompagnant', () => {
  it('retourne null quand HOSPITALISATION absente', () => {
    expect(new RegleLitAccompagnant().appliquer([])).toBeNull();
  });

  it('retourne null quand HOSPITALISATION = HOSPITALISATION_ESSENTIEL', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'HOSPITALISATION', clesOptions: ['HOSPITALISATION_ESSENTIEL'] }];
    expect(new RegleLitAccompagnant().appliquer(reponses)).toBeNull();
  });

  it('retourne null quand HOSPITALISATION = HOSPITALISATION_CHAMBRE_SEULE', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'HOSPITALISATION', clesOptions: ['HOSPITALISATION_CHAMBRE_SEULE'] }];
    expect(new RegleLitAccompagnant().appliquer(reponses)).toBeNull();
  });

  it("exprime 'actif' quand HOSPITALISATION = HOSPITALISATION_CONFORT_MAX", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'HOSPITALISATION', clesOptions: ['HOSPITALISATION_CONFORT_MAX'] }];
    expect(new RegleLitAccompagnant().appliquer(reponses)).toEqual({
      besoinId: 'LIT_ACCOMPAGNANT',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['HOSPITALISATION'],
    });
  });
});
