import { describe, expect, it } from 'vitest';
import { Profil } from './profil';
import type { Question } from './question';
import type { Reponse } from './reponse';

// ============================================================================
// Fixtures synthétiques
// ============================================================================

const QU: Question = {
  id: 'QU',
  cle: 'FOYER',
  libelle: 'Question choix unique',
  type: 'CHOIX_UNIQUE',
  options: [
    { id: 'A', cle: 'FOYER_SEUL', libelle: 'A' },
    { id: 'B', cle: 'FOYER_CONJOINT', libelle: 'B' },
  ],
  conditionAffichage: { type: 'TOUJOURS' },
};

const QU2: Question = {
  id: 'QU2',
  cle: 'AGE',
  libelle: 'Autre question choix unique',
  type: 'CHOIX_UNIQUE',
  options: [
    { id: 'X', cle: 'AGE_MOINS_30', libelle: 'X' },
    { id: 'Y', cle: 'AGE_30_50', libelle: 'Y' },
  ],
  conditionAffichage: { type: 'TOUJOURS' },
};

const QM: Question = {
  id: 'QM',
  cle: 'DENTAIRE',
  libelle: 'Question choix multiple',
  type: 'CHOIX_MULTIPLE',
  options: [
    { id: 'P', cle: 'DENTAIRE_PROTHESE', libelle: 'P' },
    { id: 'Q', cle: 'DENTAIRE_IMPLANT', libelle: 'Q' },
    { id: 'R', cle: 'DENTAIRE_ORTHODONTIE', libelle: 'R' },
  ],
  conditionAffichage: { type: 'TOUJOURS' },
};

const QR: Question = {
  id: 'QR',
  cle: 'PRIORITES',
  libelle: 'Question répartition',
  type: 'REPARTITION_POINTS',
  options: [
    { id: 'AXE1', cle: 'PRIORITES_IMMEDIATETE', libelle: 'Axe 1' },
    { id: 'AXE2', cle: 'PRIORITES_LISIBILITE', libelle: 'Axe 2' },
    { id: 'AXE3', cle: 'PRIORITES_EVOLUTIVITE', libelle: 'Axe 3' },
  ],
  conditionAffichage: { type: 'TOUJOURS' },
};

const CATALOGUE: readonly Question[] = [QU, QU2, QM, QR];

function profilVide(): Profil {
  return new Profil('p1', new Date('2026-04-21'), CATALOGUE, []);
}

function reponseFigee(id: string, question: Question, valeurs: string[]): Reponse {
  return { id, question, valeurs };
}

// ============================================================================
// constructor + id / dateCreation
// ============================================================================

describe('Profil — constructor', () => {
  it("expose l'id fourni", () => {
    const p = new Profil('p-42', new Date(), CATALOGUE, []);
    expect(p.id).toBe('p-42');
  });

  it('expose la dateCreation fournie', () => {
    const date = new Date('2026-04-21T10:00:00Z');
    const p = new Profil('p1', date, CATALOGUE, []);
    expect(p.dateCreation).toBe(date);
  });

  it('accepte une liste de réponses initiale (hydratation)', () => {
    const reponses = [reponseFigee('r1', QU, ['A'])];
    const p = new Profil('p1', new Date(), CATALOGUE, reponses);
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
    const p = new Profil('p1', new Date(), CATALOGUE, [reponseFigee('r1', QU, ['A'])]);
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
// peutRepondre — fixtures
// ============================================================================

const Q1_PARENT: Question = {
  id: 'q1-id',
  cle: 'FOYER',
  libelle: 'Bénéficiaires',
  type: 'CHOIX_UNIQUE',
  options: [
    { id: 'opt-seul', cle: 'FOYER_SEUL', libelle: 'Seul' },
    { id: 'opt-conjoint', cle: 'FOYER_CONJOINT', libelle: 'Conjoint' },
    { id: 'opt-famille', cle: 'FOYER_FAMILLE', libelle: 'Famille' },
  ],
  conditionAffichage: { type: 'TOUJOURS' },
};

const Q3_ENFANT: Question = {
  id: 'q3-id',
  cle: 'PROJET_ENFANT',
  libelle: 'Projet parental',
  type: 'CHOIX_UNIQUE',
  options: [
    { id: 'opt-oui', cle: 'PROJET_ENFANT_OUI', libelle: 'Oui' },
    { id: 'opt-non', cle: 'PROJET_ENFANT_NON', libelle: 'Non' },
  ],
  conditionAffichage: {
    type: 'REPONSE_PARMI',
    questionCle: 'FOYER',
    optionsCles: ['FOYER_CONJOINT', 'FOYER_FAMILLE'],
  },
};

const Q6_MULTI: Question = {
  id: 'q6-id',
  cle: 'DENTAIRE',
  libelle: 'Dentaire',
  type: 'CHOIX_MULTIPLE',
  options: [
    { id: 'opt-aucun', cle: 'DENTAIRE_AUCUN', libelle: 'Aucun' },
    { id: 'opt-prothese', cle: 'DENTAIRE_PROTHESE', libelle: 'Prothèse' },
    { id: 'opt-implant', cle: 'DENTAIRE_IMPLANT', libelle: 'Implant' },
  ],
  conditionAffichage: { type: 'TOUJOURS' },
};

const Q10_DEP_MULTI: Question = {
  id: 'q10-id',
  cle: 'AUDITIF',
  libelle: 'Dépendante de DENTAIRE',
  type: 'CHOIX_UNIQUE',
  options: [
    { id: 'opt-o', cle: 'AUDITIF_OUI', libelle: 'Oui' },
    { id: 'opt-n', cle: 'AUDITIF_NON', libelle: 'Non' },
  ],
  conditionAffichage: {
    type: 'REPONSE_PARMI',
    questionCle: 'DENTAIRE',
    optionsCles: ['DENTAIRE_PROTHESE', 'DENTAIRE_IMPLANT'],
  },
};

// ============================================================================
// peutRepondre
// ============================================================================

describe('Profil — peutRepondre', () => {
  it('renvoie un booléen', () => {
    const p = profilVide();
    expect(typeof p.peutRepondre(QU)).toBe('boolean');
  });

  it('renvoie true quand conditionAffichage est TOUJOURS', () => {
    const p = new Profil('p', new Date(), [Q1_PARENT], []);
    expect(p.peutRepondre(Q1_PARENT)).toBe(true);
  });

  describe('REPONSE_PARMI (CHOIX_UNIQUE dépendance)', () => {
    it("renvoie false si la question dépendance n'a pas encore été répondue", () => {
      const p = new Profil('p', new Date(), [Q1_PARENT, Q3_ENFANT], []);
      expect(p.peutRepondre(Q3_ENFANT)).toBe(false);
    });

    it('renvoie true si la réponse à la dépendance correspond à une option acceptée', () => {
      const p = new Profil('p', new Date(), [Q1_PARENT, Q3_ENFANT], []);
      p.repondre(Q1_PARENT, ['opt-conjoint']);
      expect(p.peutRepondre(Q3_ENFANT)).toBe(true);
    });

    it('renvoie false si la réponse à la dépendance est hors des options acceptées', () => {
      const p = new Profil('p', new Date(), [Q1_PARENT, Q3_ENFANT], []);
      p.repondre(Q1_PARENT, ['opt-seul']);
      expect(p.peutRepondre(Q3_ENFANT)).toBe(false);
    });
  });

  describe('REPONSE_PARMI (CHOIX_MULTIPLE dépendance)', () => {
    it("renvoie true si au moins une valeur du choix multiple est acceptée", () => {
      const p = new Profil('p', new Date(), [Q6_MULTI, Q10_DEP_MULTI], []);
      p.repondre(Q6_MULTI, ['opt-aucun', 'opt-prothese']);
      expect(p.peutRepondre(Q10_DEP_MULTI)).toBe(true);
    });

    it("renvoie false si aucune valeur du choix multiple n'est acceptée", () => {
      const p = new Profil('p', new Date(), [Q6_MULTI, Q10_DEP_MULTI], []);
      p.repondre(Q6_MULTI, ['opt-aucun']);
      expect(p.peutRepondre(Q10_DEP_MULTI)).toBe(false);
    });
  });

  it("lève si la question ne fait pas partie du catalogue injecté", () => {
    const p = new Profil('p', new Date(), [Q1_PARENT], []);
    expect(() => p.peutRepondre(Q3_ENFANT)).toThrow();
  });

  it("résout la dépendance par cle et la réponse par question.id, indépendamment de leur position", () => {
    const QDummy: Question = {
      id: 'qdummy-id',
      cle: 'HOSPITALISATION',
      libelle: 'Dummy placée avant la dépendance',
      type: 'CHOIX_UNIQUE',
      options: [{ id: 'd1', cle: 'HOSPITALISATION_ESSENTIEL', libelle: 'D1' }],
      conditionAffichage: { type: 'TOUJOURS' },
    };
    const p = new Profil('p', new Date(), [QDummy, Q1_PARENT, Q3_ENFANT], []);
    p.repondre(QDummy, ['d1']);
    p.repondre(Q1_PARENT, ['opt-conjoint']);
    expect(p.peutRepondre(Q3_ENFANT)).toBe(true);
  });

  it("renvoie false si aucune valeur de la réponse ne correspond à une option de la dépendance", () => {
    const p = new Profil('p', new Date(), [Q1_PARENT, Q3_ENFANT], []);
    p.repondre(Q1_PARENT, ['id-inconnu']);
    expect(p.peutRepondre(Q3_ENFANT)).toBe(false);
  });
});

describe('Profil — repondre (accessibilité)', () => {
  it("rejette une question dont peutRepondre est false", () => {
    const p = new Profil('p', new Date(), [Q1_PARENT, Q3_ENFANT], []);
    expect(() => p.repondre(Q3_ENFANT, ['opt-oui'])).toThrow();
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

  it('rejette une valeur décimale même si parseInt donne une somme valide', () => {
    const p = profilVide();
    expect(() => p.repondre(QR, ['2.5', '2', '1'])).toThrow();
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

// ============================================================================
// questionCourante
// ============================================================================

const Q5_DEPEND_Q3: Question = {
  id: 'q5-id',
  cle: 'OPTIQUE',
  libelle: 'Dépend de PROJET_ENFANT',
  type: 'CHOIX_UNIQUE',
  options: [
    { id: 'opt-o5', cle: 'OPTIQUE_OUI', libelle: 'Oui' },
    { id: 'opt-n5', cle: 'OPTIQUE_NON', libelle: 'Non' },
  ],
  conditionAffichage: {
    type: 'REPONSE_PARMI',
    questionCle: 'PROJET_ENFANT',
    optionsCles: ['PROJET_ENFANT_OUI'],
  },
};

describe('Profil — questionCourante', () => {
  it('renvoie la première question du catalogue si aucune réponse', () => {
    const p = new Profil('p', new Date(), [Q1_PARENT, Q6_MULTI], []);
    expect(p.questionCourante()).toBe(Q1_PARENT);
  });

  it('respecte l\'ordre du catalogue, pas l\'ordre des réponses', () => {
    const p = new Profil('p', new Date(), [Q1_PARENT, Q6_MULTI], []);
    p.repondre(Q1_PARENT, ['opt-seul']);
    expect(p.questionCourante()).toBe(Q6_MULTI);
  });

  it('skippe les questions non répondables (branchage)', () => {
    const p = new Profil('p', new Date(), [Q1_PARENT, Q3_ENFANT, Q6_MULTI], []);
    p.repondre(Q1_PARENT, ['opt-seul']);
    expect(p.questionCourante()).toBe(Q6_MULTI);
  });

  it('inclut une question précédemment skippée quand le branchage l\'active', () => {
    const p = new Profil('p', new Date(), [Q1_PARENT, Q3_ENFANT, Q6_MULTI], []);
    p.repondre(Q1_PARENT, ['opt-conjoint']);
    expect(p.questionCourante()).toBe(Q3_ENFANT);
  });

  it('renvoie undefined quand toutes les questions répondables sont répondues', () => {
    const p = new Profil('p', new Date(), [Q1_PARENT, Q3_ENFANT], []);
    p.repondre(Q1_PARENT, ['opt-seul']);
    expect(p.questionCourante()).toBeUndefined();
  });

  it('renvoie undefined si le catalogue est vide', () => {
    const p = new Profil('p', new Date(), [], []);
    expect(p.questionCourante()).toBeUndefined();
  });

  it('renvoie undefined si aucune question n\'est répondable (toutes dépendantes non satisfaites)', () => {
    const p = new Profil('p', new Date(), [Q3_ENFANT], []);
    expect(p.questionCourante()).toBeUndefined();
  });
});

// ============================================================================
// repondre — purge en cascade (I4)
// ============================================================================

describe('Profil — repondre (purge en cascade)', () => {
  it('purge une réponse devenue non répondable après changement de la dépendance', () => {
    const p = new Profil('p', new Date(), [Q1_PARENT, Q3_ENFANT], []);
    p.repondre(Q1_PARENT, ['opt-conjoint']);
    p.repondre(Q3_ENFANT, ['opt-oui']);
    p.repondre(Q1_PARENT, ['opt-seul']);
    expect(p.reponseA('q3-id')).toBeUndefined();
  });

  it('laisse intactes les réponses qui restent répondables', () => {
    const p = new Profil('p', new Date(), [Q1_PARENT, Q6_MULTI, Q3_ENFANT], []);
    p.repondre(Q1_PARENT, ['opt-conjoint']);
    p.repondre(Q6_MULTI, ['opt-prothese']);
    p.repondre(Q3_ENFANT, ['opt-oui']);
    p.repondre(Q1_PARENT, ['opt-seul']);
    expect(p.reponseA('q6-id')?.valeurs).toEqual(['opt-prothese']);
  });

  it('itère la purge jusqu\'au point fixe (cascade multi-niveaux)', () => {
    const p = new Profil(
      'p',
      new Date(),
      [Q1_PARENT, Q3_ENFANT, Q5_DEPEND_Q3],
      [],
    );
    p.repondre(Q1_PARENT, ['opt-conjoint']);
    p.repondre(Q3_ENFANT, ['opt-oui']);
    p.repondre(Q5_DEPEND_Q3, ['opt-o5']);
    p.repondre(Q1_PARENT, ['opt-seul']);
    expect(p.reponseA('q3-id')).toBeUndefined();
    expect(p.reponseA('q5-id')).toBeUndefined();
  });

  it('ne purge rien si la nouvelle réponse maintient le branchage aval', () => {
    const p = new Profil('p', new Date(), [Q1_PARENT, Q3_ENFANT], []);
    p.repondre(Q1_PARENT, ['opt-conjoint']);
    p.repondre(Q3_ENFANT, ['opt-oui']);
    p.repondre(Q1_PARENT, ['opt-famille']);
    expect(p.reponseA('q3-id')?.valeurs).toEqual(['opt-oui']);
  });

  it('garantit que toutesLesReponses ne contient que des réponses répondables (I4)', () => {
    const p = new Profil('p', new Date(), [Q1_PARENT, Q3_ENFANT], []);
    p.repondre(Q1_PARENT, ['opt-conjoint']);
    p.repondre(Q3_ENFANT, ['opt-oui']);
    p.repondre(Q1_PARENT, ['opt-seul']);
    for (const r of p.toutesLesReponses()) {
      expect(p.peutRepondre(r.question)).toBe(true);
    }
  });
});
