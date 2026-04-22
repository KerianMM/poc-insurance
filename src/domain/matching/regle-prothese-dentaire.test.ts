import { describe, expect, it } from 'vitest';
import { RegleProtheseDentaire } from './regle-prothese-dentaire';
import type { ReponseMatching } from './reponse-matching';

describe('RegleProtheseDentaire', () => {
  it('retourne null quand Q6 absente', () => {
    expect(new RegleProtheseDentaire().appliquer([])).toBeNull();
  });

  it('retourne null quand Q6 ne contient ni PROTHESE ni INCERTAIN', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q6', clesOptions: ['Q6_IMPLANT'] }];
    expect(new RegleProtheseDentaire().appliquer(reponses)).toBeNull();
  });

  it("exprime 'envisage' sans eventuel quand Q6_PROTHESE et Q6.1 absente", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q6', clesOptions: ['Q6_PROTHESE'] }];
    expect(new RegleProtheseDentaire().appliquer(reponses)).toEqual({
      besoinId: 'PROTHESE_DENTAIRE',
      contexte: 'envisage',
      eventuel: false,
      questionOrigine: ['Q6'],
    });
  });

  it("exprime 'envisage' sans eventuel quand Q6_PROTHESE et Q6.1 = Q6_1_NON", () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'Q6', clesOptions: ['Q6_PROTHESE'] },
      { cleQuestion: 'Q6_1', clesOptions: ['Q6_1_NON'] },
    ];
    expect(new RegleProtheseDentaire().appliquer(reponses)).toEqual({
      besoinId: 'PROTHESE_DENTAIRE',
      contexte: 'envisage',
      eventuel: false,
      questionOrigine: ['Q6'],
    });
  });

  it("exprime 'envisage' avec eventuel true quand Q6_PROTHESE et Q6.1 = Q6_1_OUI (< 12 mois)", () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'Q6', clesOptions: ['Q6_PROTHESE'] },
      { cleQuestion: 'Q6_1', clesOptions: ['Q6_1_OUI'] },
    ];
    expect(new RegleProtheseDentaire().appliquer(reponses)).toEqual({
      besoinId: 'PROTHESE_DENTAIRE',
      contexte: 'envisage',
      eventuel: true,
      questionOrigine: ['Q6', 'Q6_1'],
    });
  });

  it("exprime 'incertain' quand Q6 contient Q6_INCERTAIN seul", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q6', clesOptions: ['Q6_INCERTAIN'] }];
    expect(new RegleProtheseDentaire().appliquer(reponses)).toEqual({
      besoinId: 'PROTHESE_DENTAIRE',
      contexte: 'incertain',
      eventuel: false,
      questionOrigine: ['Q6'],
    });
  });

  it("priorité : Q6_PROTHESE + Q6_INCERTAIN → 'envisage'", () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'Q6', clesOptions: ['Q6_PROTHESE', 'Q6_INCERTAIN'] },
    ];
    expect(new RegleProtheseDentaire().appliquer(reponses)).toEqual({
      besoinId: 'PROTHESE_DENTAIRE',
      contexte: 'envisage',
      eventuel: false,
      questionOrigine: ['Q6'],
    });
  });
});
