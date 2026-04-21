import { describe, expect, it } from 'vitest';
import { Profil } from './profil';
import type { Question } from './question';
import type { Reponse } from './reponse';

// ============================================================================
// Fixtures synthétiques — ne reflètent aucun cas métier, servent uniquement
// à instancier des entités valides pour exercer l'API de Profil.
// ============================================================================

const QU: Question = {
  id: 'QU',
  libelle: 'Question choix unique',
  type: 'CHOIX_UNIQUE',
  options: [
    { id: 'A', libelle: 'A' },
    { id: 'B', libelle: 'B' },
  ],
};

const QU2: Question = {
  id: 'QU2',
  libelle: 'Autre question choix unique',
  type: 'CHOIX_UNIQUE',
  options: [
    { id: 'X', libelle: 'X' },
    { id: 'Y', libelle: 'Y' },
  ],
};

const QM: Question = {
  id: 'QM',
  libelle: 'Question choix multiple',
  type: 'CHOIX_MULTIPLE',
  options: [
    { id: 'P', libelle: 'P' },
    { id: 'Q', libelle: 'Q' },
    { id: 'R', libelle: 'R' },
  ],
};

const QR: Question = {
  id: 'QR',
  libelle: 'Question répartition',
  type: 'REPARTITION_POINTS',
  options: [
    { id: 'AXE1', libelle: 'Axe 1' },
    { id: 'AXE2', libelle: 'Axe 2' },
    { id: 'AXE3', libelle: 'Axe 3' },
  ],
};

function profilVide(): Profil {
  return new Profil('p1', new Date('2026-04-21'), []);
}

function reponseFigee(id: string, question: Question, valeurs: string[]): Reponse {
  return { id, question, valeurs };
}

// ============================================================================
// constructor + id / dateCreation
// ============================================================================

describe('Profil — constructor', () => {
  it("expose l'id fourni", () => {
    const p = new Profil('p-42', new Date(), []);
    expect(p.id).toBe('p-42');
  });

  it('expose la dateCreation fournie', () => {
    const date = new Date('2026-04-21T10:00:00Z');
    const p = new Profil('p1', date, []);
    expect(p.dateCreation).toBe(date);
  });

  it('accepte une liste de réponses initiale (hydratation)', () => {
    const reponses = [reponseFigee('r1', QU, ['A'])];
    const p = new Profil('p1', new Date(), reponses);
    expect(p.toutesLesReponses()).toHaveLength(1);
  });
});

// ============================================================================
// reponseA
// ============================================================================

describe('Profil — reponseA', () => {
  it('renvoie undefined si aucune réponse pour la question', () => {
    expect(profilVide().reponseA('QU')).toBeUndefined();
  });

  it('renvoie la Reponse quand elle existe', () => {
    const p = new Profil('p1', new Date(), [reponseFigee('r1', QU, ['A'])]);
    const r = p.reponseA('QU');
    expect(r).toBeDefined();
    expect(r!.question).toBe(QU);
    expect(r!.valeurs).toEqual(['A']);
  });
});

// ============================================================================
// toutesLesReponses
// ============================================================================

describe('Profil — toutesLesReponses', () => {
  it('renvoie une liste vide si aucune réponse', () => {
    expect(profilVide().toutesLesReponses()).toEqual([]);
  });

  it('renvoie les réponses dans l\'ordre d\'enregistrement', () => {
    const p = profilVide();
    p.repondre(QU, ['A']);
    p.repondre(QU2, ['X']);
    const ids = p.toutesLesReponses().map((r) => r.question.id);
    expect(ids).toEqual(['QU', 'QU2']);
  });

  it('retourne une liste en lecture seule (typage)', () => {
    const p = profilVide();
    p.repondre(QU, ['A']);
    const snapshot = p.toutesLesReponses();
    // @ts-expect-error — le type est readonly, push doit être interdit
    snapshot.push(reponseFigee('x', QU2, ['X']));
  });
});

// ============================================================================
// peutRepondre
// ============================================================================

describe('Profil — peutRepondre', () => {
  it('renvoie un booléen', () => {
    const p = profilVide();
    expect(typeof p.peutRepondre(QU)).toBe('boolean');
  });
});

// ============================================================================
// repondre — forme des valeurs (I3)
// ============================================================================

describe('Profil — repondre (CHOIX_UNIQUE)', () => {
  it('accepte exactement 1 valeur', () => {
    const p = profilVide();
    expect(() => p.repondre(QU, ['A'])).not.toThrow();
  });

  it('rejette 0 valeur', () => {
    const p = profilVide();
    expect(() => p.repondre(QU, [])).toThrow();
  });

  it('rejette 2 valeurs', () => {
    const p = profilVide();
    expect(() => p.repondre(QU, ['A', 'B'])).toThrow();
  });
});

describe('Profil — repondre (CHOIX_MULTIPLE)', () => {
  it('accepte 1 valeur', () => {
    const p = profilVide();
    expect(() => p.repondre(QM, ['P'])).not.toThrow();
  });

  it('accepte n valeurs distinctes', () => {
    const p = profilVide();
    expect(() => p.repondre(QM, ['P', 'Q', 'R'])).not.toThrow();
  });

  it('rejette 0 valeur', () => {
    const p = profilVide();
    expect(() => p.repondre(QM, [])).toThrow();
  });

  it('rejette les doublons', () => {
    const p = profilVide();
    expect(() => p.repondre(QM, ['P', 'P'])).toThrow();
  });
});

describe('Profil — repondre (REPARTITION_POINTS)', () => {
  it('accepte 3 entiers ≥ 0 dont la somme vaut 5', () => {
    const p1 = profilVide();
    const p2 = profilVide();
    expect(() => p1.repondre(QR, ['2', '2', '1'])).not.toThrow();
    expect(() => p2.repondre(QR, ['5', '0', '0'])).not.toThrow();
  });

  it('rejette si pas exactement 3 valeurs', () => {
    const p1 = profilVide();
    const p2 = profilVide();
    expect(() => p1.repondre(QR, ['2', '3'])).toThrow();
    expect(() => p2.repondre(QR, ['1', '1', '1', '2'])).toThrow();
  });

  it('rejette si la somme est différente de 5', () => {
    const p = profilVide();
    expect(() => p.repondre(QR, ['2', '2', '2'])).toThrow();
  });

  it('rejette une valeur négative', () => {
    const p = profilVide();
    expect(() => p.repondre(QR, ['7', '-1', '-1'])).toThrow();
  });

  it('rejette une valeur non entière', () => {
    const p1 = profilVide();
    const p2 = profilVide();
    expect(() => p1.repondre(QR, ['2.5', '1.5', '1'])).toThrow();
    expect(() => p2.repondre(QR, ['abc', '2', '3'])).toThrow();
  });
});

// ============================================================================
// repondre — unicité (I1) et persistance observable via reponseA
// ============================================================================

describe('Profil — repondre (persistance)', () => {
  it('rend la réponse lisible via reponseA', () => {
    const p = profilVide();
    p.repondre(QU, ['A']);
    expect(p.reponseA('QU')?.valeurs).toEqual(['A']);
  });

  it('écrase la réponse existante pour la même question', () => {
    const p = profilVide();
    p.repondre(QU, ['A']);
    p.repondre(QU, ['B']);
    expect(p.reponseA('QU')?.valeurs).toEqual(['B']);
    expect(p.toutesLesReponses()).toHaveLength(1);
  });

  it("n'affecte pas les réponses à d'autres questions", () => {
    const p = profilVide();
    p.repondre(QU, ['A']);
    p.repondre(QU2, ['X']);
    p.repondre(QU, ['B']);
    expect(p.reponseA('QU2')?.valeurs).toEqual(['X']);
  });
});
