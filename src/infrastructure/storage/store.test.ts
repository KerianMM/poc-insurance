import { describe, expect, it } from 'vitest';
import { createStore } from './store';

describe('createStore', () => {
  it('renvoie un store dont les 13 collections sont vides', () => {
    const store = createStore();
    expect(store.questions.list()).toEqual([]);
    expect(store.optionsReponse.list()).toEqual([]);
    expect(store.offres.list()).toEqual([]);
    expect(store.composants.list()).toEqual([]);
    expect(store.besoins.list()).toEqual([]);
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
    a.besoins.create({ nom: 'X', categorie: 'Y' });
    expect(b.besoins.list()).toEqual([]);
  });
});

describe('Collection.create', () => {
  it('génère un id non vide et renvoie l\'entité complète', () => {
    const store = createStore();
    const besoin = store.besoins.create({ nom: 'Optique', categorie: 'OPTIQUE' });
    expect(typeof besoin.id).toBe('string');
    expect(besoin.id).not.toBe('');
    expect(besoin.nom).toBe('Optique');
    expect(besoin.categorie).toBe('OPTIQUE');
  });

  it('génère des ids distincts pour chaque appel', () => {
    const store = createStore();
    const a = store.besoins.create({ nom: 'A', categorie: 'X' });
    const b = store.besoins.create({ nom: 'B', categorie: 'X' });
    expect(a.id).not.toBe(b.id);
  });

  it('rend l\'entité accessible via read', () => {
    const store = createStore();
    const besoin = store.besoins.create({ nom: 'Optique', categorie: 'OPTIQUE' });
    expect(store.besoins.read(besoin.id)).toBe(besoin);
  });
});

describe('Collection.read', () => {
  it('renvoie undefined pour un id inconnu', () => {
    const store = createStore();
    expect(store.besoins.read('inconnu')).toBeUndefined();
  });
});

describe('Collection.update', () => {
  it('renvoie undefined si l\'entité n\'existe pas', () => {
    const store = createStore();
    expect(store.besoins.update('inconnu', { nom: 'X' })).toBeUndefined();
  });

  it('applique un patch partiel et préserve les autres champs', () => {
    const store = createStore();
    const besoin = store.besoins.create({ nom: 'Optique', categorie: 'OPTIQUE' });
    const updated = store.besoins.update(besoin.id, { nom: 'Optique adulte' });
    expect(updated).toBeDefined();
    expect(updated!.id).toBe(besoin.id);
    expect(updated!.nom).toBe('Optique adulte');
    expect(updated!.categorie).toBe('OPTIQUE');
  });

  it('rend la mise à jour visible depuis read', () => {
    const store = createStore();
    const besoin = store.besoins.create({ nom: 'Optique', categorie: 'OPTIQUE' });
    store.besoins.update(besoin.id, { nom: 'Modifié' });
    expect(store.besoins.read(besoin.id)!.nom).toBe('Modifié');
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
    expect(store.besoins.delete('inconnu')).toBe(false);
  });

  it('renvoie true et retire l\'entité de la collection', () => {
    const store = createStore();
    const besoin = store.besoins.create({ nom: 'Optique', categorie: 'OPTIQUE' });
    expect(store.besoins.delete(besoin.id)).toBe(true);
    expect(store.besoins.read(besoin.id)).toBeUndefined();
    expect(store.besoins.list()).toEqual([]);
  });
});

describe('Collection.list', () => {
  it('renvoie un tableau vide sur une collection vide', () => {
    const store = createStore();
    expect(store.besoins.list()).toEqual([]);
  });

  it('renvoie les entités dans l\'ordre d\'insertion', () => {
    const store = createStore();
    const a = store.besoins.create({ nom: 'A', categorie: 'X' });
    const b = store.besoins.create({ nom: 'B', categorie: 'X' });
    const c = store.besoins.create({ nom: 'C', categorie: 'X' });
    expect(store.besoins.list()).toEqual([a, b, c]);
  });

  it('reflète suppressions', () => {
    const store = createStore();
    const a = store.besoins.create({ nom: 'A', categorie: 'X' });
    const b = store.besoins.create({ nom: 'B', categorie: 'X' });
    store.besoins.delete(a.id);
    expect(store.besoins.list()).toEqual([b]);
  });
});

describe('intégration graphe', () => {
  it('assemble une Question avec ses OptionReponse par référence partagée', () => {
    const store = createStore();
    const opt1 = store.optionsReponse.create({ libelle: 'Oui' });
    const opt2 = store.optionsReponse.create({ libelle: 'Non' });
    const question = store.questions.create({
      libelle: 'Êtes-vous porteur de lunettes ?',
      type: 'CHOIX_UNIQUE',
      conditionAffichage: '',
      options: [opt1, opt2],
    });
    const read = store.questions.read(question.id)!;
    expect(read.options[0]).toBe(opt1);
    expect(read.options[1]).toBe(opt2);
  });
});