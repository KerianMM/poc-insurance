import { beforeEach, describe, expect, it } from 'vitest';
import { Profil } from '../../domain/profil/profil.ts';
import type { Question as DomainQuestion } from '../../domain/profil/question.ts';
import { ProfilRepositoryStore } from './profil-repository-store.ts';
import { createStore, type Store } from '../storage/store.ts';
import type { Question as StockQuestion } from '../storage/questionnaire.ts';

// ============================================================================
// Fixtures synthétiques
// ============================================================================

function seedQuestionStock(store: Store): StockQuestion {
  return store.questions.create({
    cle: 'FOYER',
    libelle: 'Q',
    type: 'CHOIX_UNIQUE',
    conditionAffichage: { type: 'TOUJOURS' },
    options: [
      { id: 'OPT_A', cle: 'FOYER_SEUL', libelle: 'A' },
      { id: 'OPT_B', cle: 'FOYER_CONJOINT', libelle: 'B' },
    ],
  });
}

function toQuestionDomain(q: StockQuestion): DomainQuestion {
  return {
    id: q.id,
    cle: q.cle,
    libelle: q.libelle,
    type: q.type,
    options: q.options.map((o) => ({ id: o.id, cle: o.cle, libelle: o.libelle })),
    conditionAffichage: q.conditionAffichage,
  };
}

let store: Store;
let repo: ProfilRepositoryStore;

beforeEach(() => {
  store = createStore();
  repo = new ProfilRepositoryStore(store);
});

// ============================================================================
// creerNouveau
// ============================================================================

describe('ProfilRepositoryStore — creerNouveau', () => {
  it('renvoie un Profil avec un id non vide', async () => {
    const p = await repo.creerNouveau();
    expect(typeof p.id).toBe('string');
    expect(p.id).not.toBe('');
  });

  it('renvoie un Profil avec une dateCreation', async () => {
    const p = await repo.creerNouveau();
    expect(p.dateCreation).toBeInstanceOf(Date);
  });

  it('renvoie un Profil sans aucune réponse', async () => {
    const p = await repo.creerNouveau();
    expect(p.toutesLesReponses()).toEqual([]);
  });

  it('persiste le Profil dans le store', async () => {
    const p = await repo.creerNouveau();
    expect(store.profils.read(p.id)).toBeDefined();
  });

  it('initialise le storage avec pondérations à 0 et listes vides', async () => {
    const p = await repo.creerNouveau();
    const stock = store.profils.read(p.id)!;
    expect(stock.reponses).toEqual([]);
    expect(stock.besoinsExprimes).toEqual([]);
    expect(stock.ponderationImmediatete).toBe(0);
    expect(stock.ponderationLisibilite).toBe(0);
    expect(stock.ponderationEvolutivite).toBe(0);
  });
});

// ============================================================================
// charger
// ============================================================================

describe('ProfilRepositoryStore — charger', () => {
  it('renvoie null si id inconnu', async () => {
    expect(await repo.charger('inexistant')).toBeNull();
  });

  it('reconstitue un Profil précédemment créé', async () => {
    const cree = await repo.creerNouveau();
    const charge = await repo.charger(cree.id);
    expect(charge).not.toBeNull();
    expect(charge!.id).toBe(cree.id);
  });

  it('reconstitue les réponses persistées', async () => {
    const stockQuestion = seedQuestionStock(store);
    const profilDomain = await repo.creerNouveau();
    profilDomain.repondre(toQuestionDomain(stockQuestion), ['OPT_A']);
    await repo.enregistrer(profilDomain);

    const charge = await repo.charger(profilDomain.id);
    expect(charge!.reponseA(stockQuestion.id)?.valeurs).toEqual(['OPT_A']);
  });

  it('reconstitue la Question avec ses options', async () => {
    const stockQuestion = seedQuestionStock(store);
    const profilDomain = await repo.creerNouveau();
    profilDomain.repondre(toQuestionDomain(stockQuestion), ['OPT_A']);
    await repo.enregistrer(profilDomain);

    const charge = await repo.charger(profilDomain.id);
    const question = charge!.reponseA(stockQuestion.id)!.question;
    expect(question.options).toEqual([
      { id: 'OPT_A', cle: 'FOYER_SEUL', libelle: 'A' },
      { id: 'OPT_B', cle: 'FOYER_CONJOINT', libelle: 'B' },
    ]);
  });
});

// ============================================================================
// enregistrer
// ============================================================================

describe('ProfilRepositoryStore — enregistrer', () => {
  it('persiste une nouvelle réponse dans le store', async () => {
    const stockQuestion = seedQuestionStock(store);
    const profil = await repo.creerNouveau();
    profil.repondre(toQuestionDomain(stockQuestion), ['OPT_A']);
    await repo.enregistrer(profil);

    const reponsesStock = store.reponses.list();
    expect(reponsesStock).toHaveLength(1);
    expect(reponsesStock[0].valeurs).toEqual(['OPT_A']);
    expect(reponsesStock[0].question.id).toBe(stockQuestion.id);
  });

  it('met à jour une réponse existante sans doublonner', async () => {
    const stockQuestion = seedQuestionStock(store);
    const profil = await repo.creerNouveau();
    profil.repondre(toQuestionDomain(stockQuestion), ['OPT_A']);
    await repo.enregistrer(profil);

    profil.repondre(toQuestionDomain(stockQuestion), ['OPT_B']);
    await repo.enregistrer(profil);

    const reponsesStock = store.reponses.list();
    expect(reponsesStock).toHaveLength(1);
    expect(reponsesStock[0].valeurs).toEqual(['OPT_B']);
  });

  it('ne modifie pas les pondérations du Profil storage', async () => {
    const profil = await repo.creerNouveau();
    store.profils.update(profil.id, {
      ponderationImmediatete: 3,
      ponderationLisibilite: 1,
      ponderationEvolutivite: 1,
    });
    await repo.enregistrer(profil);

    const persisted = store.profils.read(profil.id)!;
    expect(persisted.ponderationImmediatete).toBe(3);
    expect(persisted.ponderationLisibilite).toBe(1);
    expect(persisted.ponderationEvolutivite).toBe(1);
  });

  it('met à jour la bonne réponse parmi plusieurs', async () => {
    const qA = store.questions.create({
      cle: 'FOYER',
      libelle: 'A',
      type: 'CHOIX_UNIQUE',
      conditionAffichage: { type: 'TOUJOURS' },
      options: [
        { id: 'A1', cle: 'FOYER_SEUL', libelle: 'A1' },
        { id: 'A2', cle: 'FOYER_CONJOINT', libelle: 'A2' },
      ],
    });
    const qB = store.questions.create({
      cle: 'AGE',
      libelle: 'B',
      type: 'CHOIX_UNIQUE',
      conditionAffichage: { type: 'TOUJOURS' },
      options: [
        { id: 'B1', cle: 'AGE_MOINS_30', libelle: 'B1' },
        { id: 'B2', cle: 'AGE_30_50', libelle: 'B2' },
      ],
    });
    const profil = await repo.creerNouveau();
    profil.repondre(toQuestionDomain(qA), ['A1']);
    profil.repondre(toQuestionDomain(qB), ['B1']);
    await repo.enregistrer(profil);

    profil.repondre(toQuestionDomain(qB), ['B2']);
    await repo.enregistrer(profil);

    const reponseA = store.reponses.list().find((r) => r.question.id === qA.id);
    const reponseB = store.reponses.list().find((r) => r.question.id === qB.id);
    expect(reponseA?.valeurs).toEqual(['A1']);
    expect(reponseB?.valeurs).toEqual(['B2']);
  });

  it('lève si le Profil n\'existe pas en storage', async () => {
    const stockQuestion = seedQuestionStock(store);
    const profil = await repo.creerNouveau();
    profil.repondre(toQuestionDomain(stockQuestion), ['OPT_A']);
    store.profils.delete(profil.id);
    await expect(repo.enregistrer(profil)).rejects.toThrow();
  });

  it("lève si la Question d'une réponse hydratée n'existe pas dans le catalogue storage", async () => {
    const stock = store.profils.create({
      dateCreation: new Date(),
      ponderationImmediatete: 0,
      ponderationLisibilite: 0,
      ponderationEvolutivite: 0,
      reponses: [],
      besoinsExprimes: [],
    });
    const questionOrpheline: DomainQuestion = {
      id: 'Q_ABSENTE',
      cle: 'FOYER',
      libelle: 'orpheline',
      type: 'CHOIX_UNIQUE',
      options: [{ id: 'X', cle: 'FOYER_SEUL', libelle: 'X' }],
      conditionAffichage: { type: 'TOUJOURS' },
    };
    const profil = new Profil(
      stock.id,
      stock.dateCreation,
      [questionOrpheline],
      [{ id: 'r-orph', question: questionOrpheline, valeurs: ['X'] }],
    );
    await expect(repo.enregistrer(profil)).rejects.toThrow();
  });

  it('ne modifie pas les besoinsExprimes du Profil storage', async () => {
    const profil = await repo.creerNouveau();
    const besoinExprime = store.besoinsExprimes.create({
      besoin: { id: 'b1', nom: 'B', categorie: 'C' },
      questionOrigine: 'Q',
      contexte: 'ctx',
      eventuel: false,
    });
    store.profils.update(profil.id, {
      besoinsExprimes: [besoinExprime],
    });
    await repo.enregistrer(profil);

    const persisted = store.profils.read(profil.id)!;
    expect(persisted.besoinsExprimes).toHaveLength(1);
    expect(persisted.besoinsExprimes[0]).toBe(besoinExprime);
  });
});
