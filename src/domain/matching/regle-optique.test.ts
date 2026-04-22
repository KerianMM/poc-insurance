import { describe, expect, it } from 'vitest';
import type { CleOption, CleQuestion, Question } from '../profil/question';
import type { Reponse } from '../profil/reponse';
import { RegleOptique } from './regle-optique';

// ============================================================================
// Fixtures
// ============================================================================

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

const Q5 = questionAvecOptions('Q5', ['Q5_OUI', 'Q5_NON']);
const Q5_1 = questionAvecOptions('Q5_1', ['Q5_1_OUI', 'Q5_1_NON']);
const Q1 = questionAvecOptions('Q1', ['Q1_SEUL', 'Q1_FAMILLE']);
const Q2 = questionAvecOptions('Q2', ['Q2_30_50', 'Q2_50_65']);

// ============================================================================
// Cas null
// ============================================================================

describe('RegleOptique — cas null', () => {
  it("retourne null quand Q5 est absente des réponses", () => {
    const regle = new RegleOptique();
    expect(regle.appliquer([])).toBeNull();
  });

  it("retourne null quand Q5 = Q5_NON", () => {
    const regle = new RegleOptique();
    const reponses = [reponseA(Q5, 'Q5_NON')];
    expect(regle.appliquer(reponses)).toBeNull();
  });

  it("retourne null quand Q5 = Q5_OUI mais Q5.1 absente", () => {
    const regle = new RegleOptique();
    const reponses = [reponseA(Q5, 'Q5_OUI')];
    expect(regle.appliquer(reponses)).toBeNull();
  });

  it("retourne null quand Q5 = Q5_NON même si Q5.1 a été répondue", () => {
    const regle = new RegleOptique();
    const reponses = [
      reponseA(Q5, 'Q5_NON'),
      reponseA(Q5_1, 'Q5_1_OUI'),
    ];
    expect(regle.appliquer(reponses)).toBeNull();
  });
});

// ============================================================================
// Cas d'expression
// ============================================================================

describe('RegleOptique — cas d\'expression', () => {
  it("exprime OPTIQUE avec contexte 'simples' quand Q5.1 = Q5_1_NON", () => {
    const regle = new RegleOptique();
    const reponses = [
      reponseA(Q5, 'Q5_OUI'),
      reponseA(Q5_1, 'Q5_1_NON'),
    ];
    expect(regle.appliquer(reponses)).toEqual({
      besoinId: 'OPTIQUE',
      contexte: 'simples',
      eventuel: false,
      questionOrigine: ['Q5', 'Q5_1'],
    });
  });

  it("exprime OPTIQUE avec contexte 'complexes' quand Q5.1 = Q5_1_OUI", () => {
    const regle = new RegleOptique();
    const reponses = [
      reponseA(Q5, 'Q5_OUI'),
      reponseA(Q5_1, 'Q5_1_OUI'),
    ];
    expect(regle.appliquer(reponses)).toEqual({
      besoinId: 'OPTIQUE',
      contexte: 'complexes',
      eventuel: false,
      questionOrigine: ['Q5', 'Q5_1'],
    });
  });
});

// ============================================================================
// Robustesse
// ============================================================================

describe('RegleOptique — robustesse', () => {
  it('ignore les réponses non pertinentes', () => {
    const regle = new RegleOptique();
    const reponses = [
      reponseA(Q1, 'Q1_FAMILLE'),
      reponseA(Q5, 'Q5_OUI'),
      reponseA(Q2, 'Q2_30_50'),
      reponseA(Q5_1, 'Q5_1_NON'),
    ];
    expect(regle.appliquer(reponses)).toEqual({
      besoinId: 'OPTIQUE',
      contexte: 'simples',
      eventuel: false,
      questionOrigine: ['Q5', 'Q5_1'],
    });
  });
});
