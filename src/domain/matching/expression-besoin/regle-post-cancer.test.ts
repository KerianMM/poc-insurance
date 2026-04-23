import { describe, expect, it } from 'vitest';
import { ReglePostCancer } from './regle-post-cancer';
import type { ReponseMatching } from '../reponse-matching';

describe('ReglePostCancer', () => {
  it('retourne null quand SITUATION absente', () => {
    expect(new ReglePostCancer().appliquer([])).toBeNull();
  });

  it('retourne null quand SITUATION = SITUATION_AUCUNE', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'SITUATION', clesOptions: ['SITUATION_AUCUNE'] }];
    expect(new ReglePostCancer().appliquer(reponses)).toBeNull();
  });

  it('retourne null quand SITUATION = SITUATION_GROSSESSE (non-oncologie)', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'SITUATION', clesOptions: ['SITUATION_GROSSESSE'] }];
    expect(new ReglePostCancer().appliquer(reponses)).toBeNull();
  });

  it("exprime 'actif' avec eventuel true quand SITUATION = SITUATION_ONCOLOGIE", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'SITUATION', clesOptions: ['SITUATION_ONCOLOGIE'] }];
    expect(new ReglePostCancer().appliquer(reponses)).toEqual({
      besoinId: 'POST_CANCER',
      contexte: 'actif',
      eventuel: true,
      questionOrigine: ['SITUATION'],
    });
  });
});
