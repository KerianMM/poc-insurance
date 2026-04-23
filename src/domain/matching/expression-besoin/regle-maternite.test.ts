import { describe, expect, it } from 'vitest';
import { RegleMaternite } from './regle-maternite';
import type { ReponseMatching } from '../reponse-matching';

describe('RegleMaternite — cas null', () => {
  it('retourne null quand aucune réponse', () => {
    expect(new RegleMaternite().appliquer([])).toBeNull();
  });

  it('retourne null quand PROJET_ENFANT = PROJET_ENFANT_NON et SITUATION = SITUATION_AUCUNE', () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'PROJET_ENFANT', clesOptions: ['PROJET_ENFANT_NON'] },
      { cleQuestion: 'SITUATION', clesOptions: ['SITUATION_AUCUNE'] },
    ];
    expect(new RegleMaternite().appliquer(reponses)).toBeNull();
  });

  it('retourne null quand SITUATION = SITUATION_ONCOLOGIE et PROJET_ENFANT absente', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'SITUATION', clesOptions: ['SITUATION_ONCOLOGIE'] }];
    expect(new RegleMaternite().appliquer(reponses)).toBeNull();
  });

  it('retourne null quand PROJET_ENFANT = PROJET_ENFANT_NON et SITUATION absente', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'PROJET_ENFANT', clesOptions: ['PROJET_ENFANT_NON'] }];
    expect(new RegleMaternite().appliquer(reponses)).toBeNull();
  });
});

describe('RegleMaternite — branche projete', () => {
  it("exprime contexte 'projete' quand PROJET_ENFANT = PROJET_ENFANT_OUI et SITUATION absente", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'PROJET_ENFANT', clesOptions: ['PROJET_ENFANT_OUI'] }];
    expect(new RegleMaternite().appliquer(reponses)).toEqual({
      besoinId: 'MATERNITE',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['PROJET_ENFANT'],
    });
  });

  it("exprime contexte 'projete' quand PROJET_ENFANT = PROJET_ENFANT_OUI et SITUATION = SITUATION_AUCUNE", () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'PROJET_ENFANT', clesOptions: ['PROJET_ENFANT_OUI'] },
      { cleQuestion: 'SITUATION', clesOptions: ['SITUATION_AUCUNE'] },
    ];
    expect(new RegleMaternite().appliquer(reponses)).toEqual({
      besoinId: 'MATERNITE',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['PROJET_ENFANT'],
    });
  });

  it("exprime contexte 'projete' quand PROJET_ENFANT = PROJET_ENFANT_OUI et SITUATION = SITUATION_ONCOLOGIE (non-grossesse n'affecte pas)", () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'PROJET_ENFANT', clesOptions: ['PROJET_ENFANT_OUI'] },
      { cleQuestion: 'SITUATION', clesOptions: ['SITUATION_ONCOLOGIE'] },
    ];
    expect(new RegleMaternite().appliquer(reponses)).toEqual({
      besoinId: 'MATERNITE',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['PROJET_ENFANT'],
    });
  });
});

describe('RegleMaternite — branche en_cours', () => {
  it("exprime contexte 'en_cours' quand SITUATION = SITUATION_GROSSESSE et PROJET_ENFANT absente", () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'SITUATION', clesOptions: ['SITUATION_GROSSESSE'] }];
    expect(new RegleMaternite().appliquer(reponses)).toEqual({
      besoinId: 'MATERNITE',
      contexte: 'en_cours',
      eventuel: true,
      questionOrigine: ['SITUATION'],
    });
  });

  it("exprime contexte 'en_cours' quand SITUATION = SITUATION_GROSSESSE et PROJET_ENFANT = PROJET_ENFANT_NON", () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'SITUATION', clesOptions: ['SITUATION_GROSSESSE'] },
      { cleQuestion: 'PROJET_ENFANT', clesOptions: ['PROJET_ENFANT_NON'] },
    ];
    expect(new RegleMaternite().appliquer(reponses)).toEqual({
      besoinId: 'MATERNITE',
      contexte: 'en_cours',
      eventuel: true,
      questionOrigine: ['SITUATION'],
    });
  });

  it('priorité SITUATION sur PROJET_ENFANT : SITUATION_GROSSESSE et PROJET_ENFANT_OUI → en_cours, origine ["SITUATION"]', () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'SITUATION', clesOptions: ['SITUATION_GROSSESSE'] },
      { cleQuestion: 'PROJET_ENFANT', clesOptions: ['PROJET_ENFANT_OUI'] },
    ];
    expect(new RegleMaternite().appliquer(reponses)).toEqual({
      besoinId: 'MATERNITE',
      contexte: 'en_cours',
      eventuel: true,
      questionOrigine: ['SITUATION'],
    });
  });
});

describe('RegleMaternite — robustesse', () => {
  it('ignore les réponses non pertinentes', () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'FOYER', clesOptions: ['FOYER_FAMILLE'] },
      { cleQuestion: 'OPTIQUE', clesOptions: ['OPTIQUE_OUI'] },
      { cleQuestion: 'PROJET_ENFANT', clesOptions: ['PROJET_ENFANT_OUI'] },
    ];
    expect(new RegleMaternite().appliquer(reponses)).toEqual({
      besoinId: 'MATERNITE',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['PROJET_ENFANT'],
    });
  });
});
