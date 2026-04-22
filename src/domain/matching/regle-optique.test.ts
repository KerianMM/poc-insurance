import { describe, expect, it } from 'vitest';
import { RegleOptique } from './regle-optique';
import type { ReponseMatching } from './reponse-matching';

describe('RegleOptique — cas null', () => {
  it('retourne null quand Q5 est absente des réponses', () => {
    expect(new RegleOptique().appliquer([])).toBeNull();
  });

  it('retourne null quand Q5 = Q5_NON', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q5', clesOptions: ['Q5_NON'] }];
    expect(new RegleOptique().appliquer(reponses)).toBeNull();
  });

  it('retourne null quand Q5 = Q5_OUI mais Q5.1 absente', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'Q5', clesOptions: ['Q5_OUI'] }];
    expect(new RegleOptique().appliquer(reponses)).toBeNull();
  });

  it('retourne null quand Q5 = Q5_NON même si Q5.1 a été répondue', () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'Q5', clesOptions: ['Q5_NON'] },
      { cleQuestion: 'Q5_1', clesOptions: ['Q5_1_OUI'] },
    ];
    expect(new RegleOptique().appliquer(reponses)).toBeNull();
  });
});

describe("RegleOptique — cas d'expression", () => {
  it("exprime OPTIQUE avec contexte 'simples' quand Q5.1 = Q5_1_NON", () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'Q5', clesOptions: ['Q5_OUI'] },
      { cleQuestion: 'Q5_1', clesOptions: ['Q5_1_NON'] },
    ];
    expect(new RegleOptique().appliquer(reponses)).toEqual({
      besoinId: 'OPTIQUE',
      contexte: 'simples',
      eventuel: false,
      questionOrigine: ['Q5', 'Q5_1'],
    });
  });

  it("exprime OPTIQUE avec contexte 'complexes' quand Q5.1 = Q5_1_OUI", () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'Q5', clesOptions: ['Q5_OUI'] },
      { cleQuestion: 'Q5_1', clesOptions: ['Q5_1_OUI'] },
    ];
    expect(new RegleOptique().appliquer(reponses)).toEqual({
      besoinId: 'OPTIQUE',
      contexte: 'complexes',
      eventuel: false,
      questionOrigine: ['Q5', 'Q5_1'],
    });
  });
});

describe('RegleOptique — robustesse', () => {
  it('ignore les réponses non pertinentes', () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'Q1', clesOptions: ['Q1_FAMILLE'] },
      { cleQuestion: 'Q5', clesOptions: ['Q5_OUI'] },
      { cleQuestion: 'Q2', clesOptions: ['Q2_30_50'] },
      { cleQuestion: 'Q5_1', clesOptions: ['Q5_1_NON'] },
    ];
    expect(new RegleOptique().appliquer(reponses)).toEqual({
      besoinId: 'OPTIQUE',
      contexte: 'simples',
      eventuel: false,
      questionOrigine: ['Q5', 'Q5_1'],
    });
  });
});
