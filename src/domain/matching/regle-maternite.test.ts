import { describe, expect, it } from 'vitest';
import type { CleOption, CleQuestion, Question } from '../profil/question';
import type { Reponse } from '../profil/reponse';
import { RegleMaternite } from './regle-maternite';

function questionAvecOptions(
  cle: CleQuestion,
  optionsCles: readonly CleOption[],
): Question {
  return {
    id: `id-${cle}`,
    cle,
    libelle: cle,
    type: 'CHOIX_UNIQUE',
    options: optionsCles.map((ocle) => ({
      id: `id-${ocle}`,
      cle: ocle,
      libelle: ocle,
    })),
    conditionAffichage: { type: 'TOUJOURS' },
  };
}

function reponseA(question: Question, optionCle: CleOption): Reponse {
  const option = question.options.find((o) => o.cle === optionCle);
  if (option === undefined) {
    throw new Error(
      `Option ${optionCle} absente de la question ${question.cle}`,
    );
  }
  return {
    id: `r-${question.cle}-${optionCle}`,
    question,
    valeurs: [option.id],
  };
}

const Q3 = questionAvecOptions('Q3', ['Q3_OUI', 'Q3_NON']);
const Q12 = questionAvecOptions('Q12', [
  'Q12_AUCUNE',
  'Q12_GROSSESSE',
  'Q12_ONCOLOGIE',
  'Q12_APPAREILLAGE',
]);
const Q1 = questionAvecOptions('Q1', ['Q1_SEUL', 'Q1_FAMILLE']);
const Q5 = questionAvecOptions('Q5', ['Q5_OUI', 'Q5_NON']);

describe('RegleMaternite — cas null', () => {
  it('retourne null quand aucune réponse', () => {
    expect(new RegleMaternite().appliquer([])).toBeNull();
  });

  it('retourne null quand Q3 = Q3_NON et Q12 = Q12_AUCUNE', () => {
    const reponses = [reponseA(Q3, 'Q3_NON'), reponseA(Q12, 'Q12_AUCUNE')];
    expect(new RegleMaternite().appliquer(reponses)).toBeNull();
  });

  it('retourne null quand Q12 = Q12_ONCOLOGIE et Q3 absente', () => {
    const reponses = [reponseA(Q12, 'Q12_ONCOLOGIE')];
    expect(new RegleMaternite().appliquer(reponses)).toBeNull();
  });

  it('retourne null quand Q3 = Q3_NON et Q12 absente', () => {
    const reponses = [reponseA(Q3, 'Q3_NON')];
    expect(new RegleMaternite().appliquer(reponses)).toBeNull();
  });
});

describe('RegleMaternite — branche projete', () => {
  it("exprime contexte 'projete' quand Q3 = Q3_OUI et Q12 absente", () => {
    const reponses = [reponseA(Q3, 'Q3_OUI')];
    expect(new RegleMaternite().appliquer(reponses)).toEqual({
      besoinId: 'MATERNITE',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['Q3'],
    });
  });

  it("exprime contexte 'projete' quand Q3 = Q3_OUI et Q12 = Q12_AUCUNE", () => {
    const reponses = [reponseA(Q3, 'Q3_OUI'), reponseA(Q12, 'Q12_AUCUNE')];
    expect(new RegleMaternite().appliquer(reponses)).toEqual({
      besoinId: 'MATERNITE',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['Q3'],
    });
  });

  it("exprime contexte 'projete' quand Q3 = Q3_OUI et Q12 = Q12_ONCOLOGIE (non-grossesse n'affecte pas)", () => {
    const reponses = [reponseA(Q3, 'Q3_OUI'), reponseA(Q12, 'Q12_ONCOLOGIE')];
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
    const reponses = [reponseA(Q12, 'Q12_GROSSESSE')];
    expect(new RegleMaternite().appliquer(reponses)).toEqual({
      besoinId: 'MATERNITE',
      contexte: 'en_cours',
      eventuel: true,
      questionOrigine: ['Q12'],
    });
  });

  it("exprime contexte 'en_cours' quand Q12 = Q12_GROSSESSE et Q3 = Q3_NON", () => {
    const reponses = [reponseA(Q12, 'Q12_GROSSESSE'), reponseA(Q3, 'Q3_NON')];
    expect(new RegleMaternite().appliquer(reponses)).toEqual({
      besoinId: 'MATERNITE',
      contexte: 'en_cours',
      eventuel: true,
      questionOrigine: ['Q12'],
    });
  });

  it('priorité Q12 sur Q3 : Q12_GROSSESSE et Q3_OUI → en_cours, origine ["Q12"]', () => {
    const reponses = [reponseA(Q12, 'Q12_GROSSESSE'), reponseA(Q3, 'Q3_OUI')];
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
    const reponses = [
      reponseA(Q1, 'Q1_FAMILLE'),
      reponseA(Q5, 'Q5_OUI'),
      reponseA(Q3, 'Q3_OUI'),
    ];
    expect(new RegleMaternite().appliquer(reponses)).toEqual({
      besoinId: 'MATERNITE',
      contexte: 'projete',
      eventuel: false,
      questionOrigine: ['Q3'],
    });
  });
});
