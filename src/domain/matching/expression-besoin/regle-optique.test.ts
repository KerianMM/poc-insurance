import { describe, expect, it } from 'vitest';
import { RegleOptique } from './regle-optique';
import type { ReponseMatching } from '../reponse-matching';

describe('RegleOptique — cas null', () => {
  it('retourne null quand OPTIQUE est absente des réponses', () => {
    expect(new RegleOptique().appliquer([])).toBeNull();
  });

  it('retourne null quand OPTIQUE = OPTIQUE_NON', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'OPTIQUE', clesOptions: ['OPTIQUE_NON'] }];
    expect(new RegleOptique().appliquer(reponses)).toBeNull();
  });

  it('retourne null quand OPTIQUE = OPTIQUE_OUI mais OPTIQUE.1 absente', () => {
    const reponses: ReponseMatching[] = [{ cleQuestion: 'OPTIQUE', clesOptions: ['OPTIQUE_OUI'] }];
    expect(new RegleOptique().appliquer(reponses)).toBeNull();
  });

  it('retourne null quand OPTIQUE = OPTIQUE_NON même si OPTIQUE.1 a été répondue', () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'OPTIQUE', clesOptions: ['OPTIQUE_NON'] },
      { cleQuestion: 'OPTIQUE_COMPLEXE', clesOptions: ['OPTIQUE_COMPLEXE_OUI'] },
    ];
    expect(new RegleOptique().appliquer(reponses)).toBeNull();
  });
});

describe("RegleOptique — cas d'expression", () => {
  it("exprime OPTIQUE avec contexte 'simples' quand OPTIQUE.1 = OPTIQUE_COMPLEXE_NON", () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'OPTIQUE', clesOptions: ['OPTIQUE_OUI'] },
      { cleQuestion: 'OPTIQUE_COMPLEXE', clesOptions: ['OPTIQUE_COMPLEXE_NON'] },
    ];
    expect(new RegleOptique().appliquer(reponses)).toEqual({
      besoinId: 'OPTIQUE',
      contexte: 'simples',
      eventuel: false,
      questionOrigine: ['OPTIQUE', 'OPTIQUE_COMPLEXE'],
    });
  });

  it("exprime OPTIQUE avec contexte 'complexes' quand OPTIQUE.1 = OPTIQUE_COMPLEXE_OUI", () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'OPTIQUE', clesOptions: ['OPTIQUE_OUI'] },
      { cleQuestion: 'OPTIQUE_COMPLEXE', clesOptions: ['OPTIQUE_COMPLEXE_OUI'] },
    ];
    expect(new RegleOptique().appliquer(reponses)).toEqual({
      besoinId: 'OPTIQUE',
      contexte: 'complexes',
      eventuel: false,
      questionOrigine: ['OPTIQUE', 'OPTIQUE_COMPLEXE'],
    });
  });
});

describe('RegleOptique — robustesse', () => {
  it('ignore les réponses non pertinentes', () => {
    const reponses: ReponseMatching[] = [
      { cleQuestion: 'FOYER', clesOptions: ['FOYER_FAMILLE'] },
      { cleQuestion: 'OPTIQUE', clesOptions: ['OPTIQUE_OUI'] },
      { cleQuestion: 'AGE', clesOptions: ['AGE_30_50'] },
      { cleQuestion: 'OPTIQUE_COMPLEXE', clesOptions: ['OPTIQUE_COMPLEXE_NON'] },
    ];
    expect(new RegleOptique().appliquer(reponses)).toEqual({
      besoinId: 'OPTIQUE',
      contexte: 'simples',
      eventuel: false,
      questionOrigine: ['OPTIQUE', 'OPTIQUE_COMPLEXE'],
    });
  });
});
