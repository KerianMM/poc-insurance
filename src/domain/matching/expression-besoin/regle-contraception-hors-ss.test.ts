import { describe, expect, it } from 'vitest';
import { RegleContraceptionHorsSS } from './regle-contraception-hors-ss';
import type { ReponseMatching } from '../reponse-matching';

describe('RegleContraceptionHorsSS', () => {
  it('retourne null quand PROJET_ENFANT absente', () => {
    expect(new RegleContraceptionHorsSS().appliquer([])).toBeNull();
  });

  it('retourne null quand PROJET_ENFANT = PROJET_ENFANT_NON', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'PROJET_ENFANT', clesOptions: ['PROJET_ENFANT_NON'] }];
    expect(new RegleContraceptionHorsSS().appliquer(reponses)).toBeNull();
  });

  it("exprime 'projete' quand PROJET_ENFANT = PROJET_ENFANT_OUI", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'PROJET_ENFANT', clesOptions: ['PROJET_ENFANT_OUI'] }];
    expect(new RegleContraceptionHorsSS().appliquer(reponses)).toEqual({
      besoinId: 'CONTRACEPTION_HORS_SS',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['PROJET_ENFANT'],
    });
  });
});
