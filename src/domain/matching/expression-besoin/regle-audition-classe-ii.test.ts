import { describe, expect, it } from 'vitest';
import { RegleAuditionClasseII } from './regle-audition-classe-ii';
import type { ReponseMatching } from '../reponse-matching';

describe('RegleAuditionClasseII', () => {
  it('retourne null quand AUDITIF absente', () => {
    expect(new RegleAuditionClasseII().appliquer([])).toBeNull();
  });

  it('retourne null quand AUDITIF = AUDITIF_NON', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'AUDITIF', clesOptions: ['AUDITIF_NON'] }];
    expect(new RegleAuditionClasseII().appliquer(reponses)).toBeNull();
  });

  it("exprime 'actif' quand AUDITIF = AUDITIF_OUI", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'AUDITIF', clesOptions: ['AUDITIF_OUI'] }];
    expect(new RegleAuditionClasseII().appliquer(reponses)).toEqual({
      besoinId: 'AUDITION_CLASSE_II',
      contexte: 'actif',
      eventuel: false,
      questionOrigine: ['AUDITIF'],
    });
  });
});
