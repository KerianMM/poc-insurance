import { describe, expect, it } from 'vitest';
import { RegleMaternite } from './regle-maternite';
import type { ReponseMatching } from './reponse-matching';

describe('RegleMaternite — cas null', () => {
  it('retourne null quand aucune réponse', () => {
    expect(new RegleMaternite().appliquer([])).toBeNull();
  });

  it('retourne null quand Q3 = Q3_NON et Q12 = Q12_AUCUNE', () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'Q3', clesOptions: ['Q3_NON'] },
      { cleQuestion: 'Q12', clesOptions: ['Q12_AUCUNE'] },
    ];
    expect(new RegleMaternite().appliquer(reponses)).toBeNull();
  });

  it('retourne null quand Q12 = Q12_ONCOLOGIE et Q3 absente', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q12', clesOptions: ['Q12_ONCOLOGIE'] }];
    expect(new RegleMaternite().appliquer(reponses)).toBeNull();
  });

  it('retourne null quand Q3 = Q3_NON et Q12 absente', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q3', clesOptions: ['Q3_NON'] }];
    expect(new RegleMaternite().appliquer(reponses)).toBeNull();
  });
});

describe('RegleMaternite — branche projete', () => {
  it("exprime contexte 'projete' quand Q3 = Q3_OUI et Q12 absente", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q3', clesOptions: ['Q3_OUI'] }];
    expect(new RegleMaternite().appliquer(reponses)).toEqual({
      besoinId: 'MATERNITE',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['Q3'],
    });
  });

  it("exprime contexte 'projete' quand Q3 = Q3_OUI et Q12 = Q12_AUCUNE", () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'Q3', clesOptions: ['Q3_OUI'] },
      { cleQuestion: 'Q12', clesOptions: ['Q12_AUCUNE'] },
    ];
    expect(new RegleMaternite().appliquer(reponses)).toEqual({
      besoinId: 'MATERNITE',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['Q3'],
    });
  });

  it("exprime contexte 'projete' quand Q3 = Q3_OUI et Q12 = Q12_ONCOLOGIE (non-grossesse n'affecte pas)", () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'Q3', clesOptions: ['Q3_OUI'] },
      { cleQuestion: 'Q12', clesOptions: ['Q12_ONCOLOGIE'] },
    ];
    expect(new RegleMaternite().appliquer(reponses)).toEqual({
      besoinId: 'MATERNITE',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['Q3'],
    });
  });
});

describe('RegleMaternite — branche en_cours', () => {
  it("exprime contexte 'en_cours' quand Q12 = Q12_GROSSESSE et Q3 absente", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q12', clesOptions: ['Q12_GROSSESSE'] }];
    expect(new RegleMaternite().appliquer(reponses)).toEqual({
      besoinId: 'MATERNITE',
      contexte: 'en_cours',
      eventuel: true,
      questionOrigine: ['Q12'],
    });
  });

  it("exprime contexte 'en_cours' quand Q12 = Q12_GROSSESSE et Q3 = Q3_NON", () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'Q12', clesOptions: ['Q12_GROSSESSE'] },
      { cleQuestion: 'Q3', clesOptions: ['Q3_NON'] },
    ];
    expect(new RegleMaternite().appliquer(reponses)).toEqual({
      besoinId: 'MATERNITE',
      contexte: 'en_cours',
      eventuel: true,
      questionOrigine: ['Q12'],
    });
  });

  it('priorité Q12 sur Q3 : Q12_GROSSESSE et Q3_OUI → en_cours, origine ["Q12"]', () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'Q12', clesOptions: ['Q12_GROSSESSE'] },
      { cleQuestion: 'Q3', clesOptions: ['Q3_OUI'] },
    ];
    expect(new RegleMaternite().appliquer(reponses)).toEqual({
      besoinId: 'MATERNITE',
      contexte: 'en_cours',
      eventuel: true,
      questionOrigine: ['Q12'],
    });
  });
});

describe('RegleMaternite — robustesse', () => {
  it('ignore les réponses non pertinentes', () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'Q1', clesOptions: ['Q1_FAMILLE'] },
      { cleQuestion: 'Q5', clesOptions: ['Q5_OUI'] },
      { cleQuestion: 'Q3', clesOptions: ['Q3_OUI'] },
    ];
    expect(new RegleMaternite().appliquer(reponses)).toEqual({
      besoinId: 'MATERNITE',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['Q3'],
    });
  });
});
