import { describe, expect, it } from 'vitest';
import { RegleProtheseDentaire } from './regle-prothese-dentaire';
import type { ReponseMatching } from '../reponse-matching';

describe('RegleProtheseDentaire', () => {
  it('retourne null quand DENTAIRE absente', () => {
    expect(new RegleProtheseDentaire().appliquer([])).toBeNull();
  });

  it('retourne null quand DENTAIRE ne contient ni PROTHESE ni INCERTAIN', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'DENTAIRE', clesOptions: ['DENTAIRE_IMPLANT'] }];
    expect(new RegleProtheseDentaire().appliquer(reponses)).toBeNull();
  });

  it("exprime 'envisage' sans eventuel quand DENTAIRE_PROTHESE et DENTAIRE.1 absente", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'DENTAIRE', clesOptions: ['DENTAIRE_PROTHESE'] }];
    expect(new RegleProtheseDentaire().appliquer(reponses)).toEqual({
      besoinId: 'PROTHESE_DENTAIRE',
      contexte: 'envisage',
      eventuel: false,
      questionOrigine: ['DENTAIRE'],
    });
  });

  it("exprime 'envisage' sans eventuel quand DENTAIRE_PROTHESE et DENTAIRE.1 = DENTAIRE_HORIZON_12M_NON", () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'DENTAIRE', clesOptions: ['DENTAIRE_PROTHESE'] },
      { cleQuestion: 'DENTAIRE_HORIZON_12M', clesOptions: ['DENTAIRE_HORIZON_12M_NON'] },
    ];
    expect(new RegleProtheseDentaire().appliquer(reponses)).toEqual({
      besoinId: 'PROTHESE_DENTAIRE',
      contexte: 'envisage',
      eventuel: false,
      questionOrigine: ['DENTAIRE'],
    });
  });

  it("exprime 'envisage' avec eventuel true quand DENTAIRE_PROTHESE et DENTAIRE.1 = DENTAIRE_HORIZON_12M_OUI (< 12 mois)", () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'DENTAIRE', clesOptions: ['DENTAIRE_PROTHESE'] },
      { cleQuestion: 'DENTAIRE_HORIZON_12M', clesOptions: ['DENTAIRE_HORIZON_12M_OUI'] },
    ];
    expect(new RegleProtheseDentaire().appliquer(reponses)).toEqual({
      besoinId: 'PROTHESE_DENTAIRE',
      contexte: 'envisage',
      eventuel: true,
      questionOrigine: ['DENTAIRE', 'DENTAIRE_HORIZON_12M'],
    });
  });

  it("exprime 'incertain' quand DENTAIRE contient DENTAIRE_INCERTAIN seul", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'DENTAIRE', clesOptions: ['DENTAIRE_INCERTAIN'] }];
    expect(new RegleProtheseDentaire().appliquer(reponses)).toEqual({
      besoinId: 'PROTHESE_DENTAIRE',
      contexte: 'incertain',
      eventuel: false,
      questionOrigine: ['DENTAIRE'],
    });
  });

  it("priorité : DENTAIRE_PROTHESE + DENTAIRE_INCERTAIN → 'envisage'", () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'DENTAIRE', clesOptions: ['DENTAIRE_PROTHESE', 'DENTAIRE_INCERTAIN'] },
    ];
    expect(new RegleProtheseDentaire().appliquer(reponses)).toEqual({
      besoinId: 'PROTHESE_DENTAIRE',
      contexte: 'envisage',
      eventuel: false,
      questionOrigine: ['DENTAIRE'],
    });
  });
});
