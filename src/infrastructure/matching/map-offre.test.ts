import { describe, expect, it } from 'vitest';
import { seedBesoinCatalogue } from '../storage/catalogue-besoins';
import { createStore } from '../storage/store';
import { mapperGarantie, mapperOffre } from './map-offre';

describe('mapperGarantie', () => {
  it('mappe une garantie avec besoin vers le besoinId correspondant', () => {
    const store = createStore();
    const catalogue = seedBesoinCatalogue(store);
    const garantieInfra = store.garanties.create({
      unite: '€',
      montant: '100€',
      perimetre: '',
      contraintes: [],
      besoin: catalogue.get('OPTIQUE'),
    });
    expect(mapperGarantie(garantieInfra, catalogue).besoinId).toBe('OPTIQUE');
  });

  it('retourne undefined pour besoin FIV (hors matching)', () => {
    const store = createStore();
    const catalogue = seedBesoinCatalogue(store);
    const garantieInfra = store.garanties.create({
      unite: '€',
      montant: '100€',
      perimetre: '',
      contraintes: [],
      besoin: catalogue.get('FIV'),
    });
    expect(mapperGarantie(garantieInfra, catalogue).besoinId).toBeUndefined();
  });

  it('retourne undefined pour une garantie sans besoin (socle)', () => {
    const store = createStore();
    const catalogue = seedBesoinCatalogue(store);
    const garantieInfra = store.garanties.create({
      unite: '%',
      montant: '100% BR',
      perimetre: '',
      contraintes: [],
    });
    expect(mapperGarantie(garantieInfra, catalogue).besoinId).toBeUndefined();
  });

  it('préserve unite, montant, perimetre et contraintes', () => {
    const store = createStore();
    const catalogue = seedBesoinCatalogue(store);
    const garantieInfra = store.garanties.create({
      unite: 'forfait €',
      montant: '1500€',
      perimetre: 'Prothèses fixes (dents visibles)',
      contraintes: [
        { categorie: 'plafond', libelle: '1 500 € par an' },
        { categorie: 'delai', libelle: 'Plafond réduit à 700 € la 1ère année' },
      ],
      besoin: catalogue.get('PROTHESE_DENTAIRE'),
    });
    expect(mapperGarantie(garantieInfra, catalogue)).toEqual({
      unite: 'forfait €',
      montant: '1500€',
      perimetre: 'Prothèses fixes (dents visibles)',
      contraintes: [
        { categorie: 'plafond', libelle: '1 500 € par an' },
        { categorie: 'delai', libelle: 'Plafond réduit à 700 € la 1ère année' },
      ],
      besoinId: 'PROTHESE_DENTAIRE',
    });
  });
});

describe('mapperOffre', () => {
  it('projette la hiérarchie Offre → Composant → Garantie', () => {
    const store = createStore();
    const catalogue = seedBesoinCatalogue(store);
    const g = store.garanties.create({
      unite: '€',
      montant: '100€',
      perimetre: '',
      contraintes: [],
      besoin: catalogue.get('MEDECINES_DOUCES'),
    });
    const c = store.composants.create({
      nom: 'BASE',
      type: 'BASE',
      garanties: [g],
      caracteristiques: [],
    });
    const o = store.offres.create({
      nom: 'Test Offre',
      assureur: 'ASSURTEST',
      composants: [c],
      caracteristiques: [],
    });
    expect(mapperOffre(o, catalogue)).toEqual({
      id: o.id,
      nom: 'Test Offre',
      assureur: 'ASSURTEST',
      composants: [
        {
          nom: 'BASE',
          type: 'BASE',
          garanties: [
            {
              unite: '€',
              montant: '100€',
              perimetre: '',
              contraintes: [],
              besoinId: 'MEDECINES_DOUCES',
            },
          ],
        },
      ],
      caracteristiques: [],
      anglesParAxe: { IMMEDIATETE: '', LISIBILITE: '', EVOLUTIVITE: '' },
    });
  });
});
