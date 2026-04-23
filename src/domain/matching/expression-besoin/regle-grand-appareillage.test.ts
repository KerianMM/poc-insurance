import { describe, expect, it } from 'vitest';
import { RegleGrandAppareillage } from './regle-grand-appareillage';
import type { ReponseMatching } from '../reponse-matching';

describe('RegleGrandAppareillage', () => {
  it('retourne null quand SITUATION absente', () => {
    expect(new RegleGrandAppareillage().appliquer([])).toBeNull();
  });

  it('retourne null quand SITUATION = SITUATION_AUCUNE', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'SITUATION', clesOptions: ['SITUATION_AUCUNE'] }];
    expect(new RegleGrandAppareillage().appliquer(reponses)).toBeNull();
  });

  it('retourne null quand SITUATION = SITUATION_ONCOLOGIE (non-appareillage)', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'SITUATION', clesOptions: ['SITUATION_ONCOLOGIE'] }];
    expect(new RegleGrandAppareillage().appliquer(reponses)).toBeNull();
  });

  it("exprime 'actif' avec eventuel true quand SITUATION = SITUATION_APPAREILLAGE", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'SITUATION', clesOptions: ['SITUATION_APPAREILLAGE'] }];
    expect(new RegleGrandAppareillage().appliquer(reponses)).toEqual({
      besoinId: 'GRAND_APPAREILLAGE',
      contexte: 'actif',
      eventuel: true,
      questionOrigine: ['SITUATION'],
    });
  });
});
