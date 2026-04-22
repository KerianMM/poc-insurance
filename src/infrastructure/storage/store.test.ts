import { describe, expect, it } from 'vitest';
import { createStore } from './store';

describe('createStore', () => {
  it('pré-seede questionnaire (17 Q / 48 options) et catalogue besoins (20) et laisse vides les 10 autres collections', () => {
    const store = createStore();
    expect(store.questions.list()).toHaveLength(17);
    expect(store.optionsReponse.list()).toHaveLength(48);
    expect(store.besoins.list()).toHaveLength(20);
    expect(store.offres.list()).toEqual([]);
    expect(store.composants.list()).toEqual([]);
    expect(store.garanties.list()).toEqual([]);
    expect(store.caracteristiquesStructurelles.list()).toEqual([]);
    expect(store.profils.list()).toEqual([]);
    expect(store.reponses.list()).toEqual([]);
    expect(store.besoinsExprimes.list()).toEqual([]);
    expect(store.recommandations.list()).toEqual([]);
    expect(store.offresRecommandees.list()).toEqual([]);
    expect(store.evaluationsBesoin.list()).toEqual([]);
  });

  it('renvoie à chaque appel un store indépendant', () => {
    const a = createStore();
    const b = createStore();
    a.garanties.create({ unite: '%', montant: '100', conditions: '', subtilite: '' });
    expect(b.garanties.list()).toEqual([]);
  });
});

// Les tests CRUD ci-dessous valident l'abstraction Collection via `store.garanties`
// (collection non pré-seedée) pour isoler le comportement de la Collection du
// contenu seedé par `createStore` (questionnaire + besoins).

describe('Collection.create', () => {
  it('génère un id non vide et renvoie l\'entité complète', () => {
    const store = createStore();
    const garantie = store.garanties.create({ unite: '%', montant: '100', conditions: '', subtilite: '' });
    expect(typeof garantie.id).toBe('string');
    expect(garantie.id).not.toBe('');
    expect(garantie.unite).toBe('%');
    expect(garantie.montant).toBe('100');
  });

  it('génère des ids distincts pour chaque appel', () => {
    const store = createStore();
    const a = store.garanties.create({ unite: 'A', montant: '1', conditions: '', subtilite: '' });
    const b = store.garanties.create({ unite: 'B', montant: '2', conditions: '', subtilite: '' });
    expect(a.id).not.toBe(b.id);
  });

  it('rend l\'entité accessible via read', () => {
    const store = createStore();
    const garantie = store.garanties.create({ unite: '%', montant: '100', conditions: '', subtilite: '' });
    expect(store.garanties.read(garantie.id)).toBe(garantie);
  });
});

describe('Collection.read', () => {
  it('renvoie undefined pour un id inconnu', () => {
    const store = createStore();
    expect(store.garanties.read('inconnu')).toBeUndefined();
  });
});

describe('Collection.update', () => {
  it('renvoie undefined si l\'entité n\'existe pas', () => {
    const store = createStore();
    expect(store.garanties.update('inconnu', { montant: '999' })).toBeUndefined();
  });

  it('applique un patch partiel et préserve les autres champs', () => {
    const store = createStore();
    const garantie = store.garanties.create({ unite: '%', montant: '100', conditions: 'c', subtilite: 's' });
    const updated = store.garanties.update(garantie.id, { montant: '200' });
    expect(updated).toBeDefined();
    expect(updated!.id).toBe(garantie.id);
    expect(updated!.montant).toBe('200');
    expect(updated!.unite).toBe('%');
    expect(updated!.conditions).toBe('c');
  });

  it('rend la mise à jour visible depuis read', () => {
    const store = createStore();
    const garantie = store.garanties.create({ unite: '%', montant: '100', conditions: '', subtilite: '' });
    store.garanties.update(garantie.id, { montant: '500' });
    expect(store.garanties.read(garantie.id)!.montant).toBe('500');
  });

  it('mute l\'instance existante — les références externes voient la mise à jour', () => {
    const store = createStore();
    const composant = store.composants.create({
      nom: 'Base',
      type: 'BASE',
      garanties: [],
      caracteristiques: [],
    });
    const offre = store.offres.create({
      nom: 'Essentielle',
      assureur: 'X',
      composants: [composant],
      caracteristiques: [],
    });
    store.composants.update(composant.id, { nom: 'Base Pro' });
    expect(offre.composants[0]!.nom).toBe('Base Pro');
  });
});

describe('Collection.delete', () => {
  it('renvoie false si l\'entité n\'existe pas', () => {
    const store = createStore();
    expect(store.garanties.delete('inconnu')).toBe(false);
  });

  it('renvoie true et retire l\'entité de la collection', () => {
    const store = createStore();
    const garantie = store.garanties.create({ unite: '%', montant: '100', conditions: '', subtilite: '' });
    expect(store.garanties.delete(garantie.id)).toBe(true);
    expect(store.garanties.read(garantie.id)).toBeUndefined();
    expect(store.garanties.list()).toEqual([]);
  });
});

describe('Collection.list', () => {
  it('renvoie un tableau vide sur une collection vide', () => {
    const store = createStore();
    expect(store.garanties.list()).toEqual([]);
  });

  it('renvoie les entités dans l\'ordre d\'insertion', () => {
    const store = createStore();
    const a = store.garanties.create({ unite: 'A', montant: '1', conditions: '', subtilite: '' });
    const b = store.garanties.create({ unite: 'B', montant: '2', conditions: '', subtilite: '' });
    const c = store.garanties.create({ unite: 'C', montant: '3', conditions: '', subtilite: '' });
    expect(store.garanties.list()).toEqual([a, b, c]);
  });

  it('reflète suppressions', () => {
    const store = createStore();
    const a = store.garanties.create({ unite: 'A', montant: '1', conditions: '', subtilite: '' });
    const b = store.garanties.create({ unite: 'B', montant: '2', conditions: '', subtilite: '' });
    store.garanties.delete(a.id);
    expect(store.garanties.list()).toEqual([b]);
  });
});

describe('intégration graphe', () => {
  it('assemble une Question avec ses OptionReponse par référence partagée', () => {
    const store = createStore();
    const opt1 = store.optionsReponse.create({ cle: 'OPTIQUE_OUI', libelle: 'Oui' });
    const opt2 = store.optionsReponse.create({ cle: 'OPTIQUE_NON', libelle: 'Non' });
    const question = store.questions.create({
      cle: 'OPTIQUE',
      libelle: 'Êtes-vous porteur de lunettes ?',
      type: 'CHOIX_UNIQUE',
      conditionAffichage: { type: 'TOUJOURS' },
      options: [opt1, opt2],
    });
    const read = store.questions.read(question.id)!;
    expect(read.options[0]).toBe(opt1);
    expect(read.options[1]).toBe(opt2);
  });
});