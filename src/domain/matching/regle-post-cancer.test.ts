import { describe, expect, it } from 'vitest';
import { ReglePostCancer } from './regle-post-cancer';
import type { ReponseMatching } from './reponse-matching';

describe('ReglePostCancer', () => {
  it('retourne null quand Q12 absente', () => {
    expect(new ReglePostCancer().appliquer([])).toBeNull();
  });

  it('retourne null quand Q12 = Q12_AUCUNE', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q12', clesOptions: ['Q12_AUCUNE'] }];
    expect(new ReglePostCancer().appliquer(reponses)).toBeNull();
  });

  it('retourne null quand Q12 = Q12_GROSSESSE (non-oncologie)', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q12', clesOptions: ['Q12_GROSSESSE'] }];
    expect(new ReglePostCancer().appliquer(reponses)).toBeNull();
  });

  it("exprime 'actif' avec eventuel true quand Q12 = Q12_ONCOLOGIE", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q12', clesOptions: ['Q12_ONCOLOGIE'] }];
    expect(new ReglePostCancer().appliquer(reponses)).toEqual({
      besoinId: 'POST_CANCER',
      contexte: 'actif',
      eventuel: true,
      questionOrigine: ['Q12'],
    });
  });
});
