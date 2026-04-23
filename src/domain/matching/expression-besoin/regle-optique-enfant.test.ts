import { describe, expect, it } from 'vitest';
import { RegleOptiqueEnfant } from './regle-optique-enfant';
import type { ReponseMatching } from '../reponse-matching';

describe('RegleOptiqueEnfant', () => {
  it('retourne null quand ENFANT_MINEUR absente', () => {
    expect(new RegleOptiqueEnfant().appliquer([])).toBeNull();
  });

  it('retourne null quand ENFANT_MINEUR = ENFANT_MINEUR_NON', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'ENFANT_MINEUR', clesOptions: ['ENFANT_MINEUR_NON'] }];
    expect(new RegleOptiqueEnfant().appliquer(reponses)).toBeNull();
  });

  it("exprime 'actif' quand ENFANT_MINEUR = ENFANT_MINEUR_OUI", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'ENFANT_MINEUR', clesOptions: ['ENFANT_MINEUR_OUI'] }];
    expect(new RegleOptiqueEnfant().appliquer(reponses)).toEqual({
      besoinId: 'OPTIQUE_ENFANT',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['ENFANT_MINEUR'],
    });
  });
});
