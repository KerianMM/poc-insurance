import { describe, expect, it } from 'vitest';
import { RegleGrandAppareillage } from './regle-grand-appareillage';
import type { ReponseMatching } from './reponse-matching';

describe('RegleGrandAppareillage', () => {
  it('retourne null quand Q12 absente', () => {
    expect(new RegleGrandAppareillage().appliquer([])).toBeNull();
  });

  it('retourne null quand Q12 = Q12_AUCUNE', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q12', clesOptions: ['Q12_AUCUNE'] }];
    expect(new RegleGrandAppareillage().appliquer(reponses)).toBeNull();
  });

  it('retourne null quand Q12 = Q12_ONCOLOGIE (non-appareillage)', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q12', clesOptions: ['Q12_ONCOLOGIE'] }];
    expect(new RegleGrandAppareillage().appliquer(reponses)).toBeNull();
  });

  it("exprime 'actif' avec eventuel true quand Q12 = Q12_APPAREILLAGE", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q12', clesOptions: ['Q12_APPAREILLAGE'] }];
    expect(new RegleGrandAppareillage().appliquer(reponses)).toEqual({
      besoinId: 'GRAND_APPAREILLAGE',
      contexte: 'actif',
      eventuel: true,
      questionOrigine: ['Q12'],
    });
  });
});
